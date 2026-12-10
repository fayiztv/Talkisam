import type { FilterQuery } from 'mongoose';
import { adminAuth } from '../config/firebase.js';
import { User, type IUserDocument } from '../models/User.js';
import type { AuthUser } from '../types/express.js';
import { ApiError } from '../utils/ApiError.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { buildMeta, type PaginationMeta } from '../utils/pagination.js';
import type {
  CreateUserInput,
  ListEmployeesQuery,
  UpdateUserInput,
} from '../validators/user.validators.js';

type ManagedRole = 'admin' | 'employee';

export interface UserDto {
  id: string;
  email: string;
  name: string;
  role: string;
  managerId: string | null;
  manager?: { id: string; name: string };
  department: string;
  phone?: string;
  isActive: boolean;
  createdBy: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface UserOption {
  id: string;
  name: string;
}

interface LeanUserRow {
  _id: unknown;
  email: string;
  name: string;
  role: string;
  managerId:
    | { _id: unknown; name: string }
    | unknown
    | null;
  department: string;
  phone?: string;
  isActive: boolean;
  createdBy: unknown | null;
  createdAt: Date;
  updatedAt: Date;
}

function mapLeanUser(row: LeanUserRow): UserDto {
  const isPopulatedManager =
    row.managerId !== null &&
    typeof row.managerId === 'object' &&
    'name' in (row.managerId as Record<string, unknown>);

  let managerId: string | null = null;
  let manager: { id: string; name: string } | undefined;

  if (isPopulatedManager) {
    const pop = row.managerId as { _id: unknown; name: string };
    managerId = String(pop._id);
    manager = { id: managerId, name: pop.name };
  } else if (row.managerId) {
    managerId = String(row.managerId);
  }

  return {
    id: String(row._id),
    email: row.email,
    name: row.name,
    role: row.role,
    managerId,
    ...(manager ? { manager } : {}),
    department: row.department,
    ...(row.phone !== undefined ? { phone: row.phone } : {}),
    isActive: row.isActive,
    createdBy: row.createdBy ? String(row.createdBy) : null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function createUser(
  actor: AuthUser,
  input: CreateUserInput,
  role: ManagedRole
): Promise<Record<string, unknown>> {
  const email = input.email.trim().toLowerCase();

  const existing = await User.exists({ email });
  if (existing) {
    throw ApiError.conflict('Email already exists', [
      { field: 'email', message: 'Email is already registered' },
    ]);
  }

  const fbUser = await adminAuth.createUser({
    email,
    password: input.password,
    displayName: input.name,
  });

  try {
    const created = await User.create({
      firebaseUid: fbUser.uid,
      email,
      name: input.name,
      role,
      managerId: role === 'employee' ? actor.id : null,
      department: input.department ?? '',
      ...(input.phone !== undefined ? { phone: input.phone } : {}),
      isActive: true,
      createdBy: actor.id,
    });

    return created.toJSON() as Record<string, unknown>;
  } catch (err) {
    try {
      await adminAuth.deleteUser(fbUser.uid);
    } catch (rollbackErr) {
      console.error('Failed to rollback Firebase user after Mongo error:', rollbackErr);
    }
    throw err;
  }
}

export async function listUsers(
  actor: AuthUser,
  role: ManagedRole,
  query: ListEmployeesQuery
): Promise<{ data: UserDto[]; meta: PaginationMeta }> {
  const filter: FilterQuery<IUserDocument> = { role };

  if (role === 'employee') {
    if (actor.role === 'admin') {
      filter.managerId = actor.id;
    } else if (actor.role === 'superAdmin' && query.managerId) {
      filter.managerId = query.managerId;
    }
  }

  if (query.status) {
    filter.isActive = query.status === 'active';
  }

  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const { page, limit } = query;
  const skip = (page - 1) * limit;

  const findQuery = User.find(filter)
    .select('email name role managerId department phone isActive createdBy createdAt updatedAt')
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(limit);

  if (actor.role === 'superAdmin' && role === 'employee') {
    findQuery.populate('managerId', 'name');
  }

  const [rows, total] = await Promise.all([
    findQuery.lean<LeanUserRow[]>(),
    User.countDocuments(filter),
  ]);

  return {
    data: rows.map(mapLeanUser),
    meta: buildMeta(total, page, limit),
  };
}

export async function listEmployeeOptions(actor: AuthUser): Promise<UserOption[]> {
  const rows = await User.find({
    role: 'employee',
    managerId: actor.id,
    isActive: true,
  })
    .select('_id name')
    .sort({ name: 1 })
    .lean<Array<{ _id: unknown; name: string }>>();

  return rows.map((row) => ({
    id: String(row._id),
    name: row.name,
  }));
}

export async function updateUser(
  actor: AuthUser,
  id: string,
  role: ManagedRole,
  input: UpdateUserInput
): Promise<Record<string, unknown>> {
  const filter: FilterQuery<IUserDocument> = {
    _id: id,
    role,
    ...(role === 'employee' ? { managerId: actor.id } : {}),
  };

  const user = await User.findOne(filter);
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  if (input.name !== undefined) {
    user.name = input.name;
  }
  if (input.department !== undefined) {
    user.department = input.department;
  }
  if (input.phone !== undefined) {
    user.phone = input.phone;
  }

  await user.save();

  if (input.name !== undefined) {
    adminAuth
      .updateUser(user.firebaseUid, { displayName: input.name })
      .catch((err: unknown) => {
        console.error('Firebase displayName sync failed:', err);
      });
  }

  return user.toJSON() as Record<string, unknown>;
}

export async function setUserStatus(
  actor: AuthUser,
  id: string,
  role: ManagedRole,
  isActive: boolean
): Promise<Record<string, unknown>> {
  if (id === actor.id) {
    throw ApiError.badRequest('Cannot change your own active status');
  }

  const filter: FilterQuery<IUserDocument> = {
    _id: id,
    role,
    ...(role === 'employee' ? { managerId: actor.id } : {}),
  };

  const user = await User.findOne(filter);
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  user.isActive = isActive;
  await user.save();

  try {
    await adminAuth.updateUser(user.firebaseUid, { disabled: !isActive });
    if (!isActive) {
      await adminAuth.revokeRefreshTokens(user.firebaseUid);
    }
  } catch (err) {
    console.error('Firebase status sync failed:', err);
  }

  return user.toJSON() as Record<string, unknown>;
}
