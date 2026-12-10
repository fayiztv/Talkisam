import type { NextFunction, Request, Response } from 'express';
import { adminAuth } from '../config/firebase.js';
import { User, type Role } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

interface LeanAuthUser {
  _id: unknown;
  firebaseUid: string;
  role: Role;
  managerId: unknown;
  name: string;
  email: string;
  isActive: boolean;
}

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw ApiError.unauthorized('Authentication required');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw ApiError.unauthorized('Authentication required');
    }

    let decodedUid: string;
    try {
      const decoded = await adminAuth.verifyIdToken(token);
      decodedUid = decoded.uid;
    } catch {
      throw ApiError.unauthorized('Invalid or expired authentication token');
    }

    const user = await User.findOne({ firebaseUid: decodedUid })
      .select('_id firebaseUid role managerId name email isActive')
      .lean<LeanAuthUser | null>();

    if (!user) {
      throw ApiError.unauthorized('Account not provisioned');
    }

    if (!user.isActive) {
      throw ApiError.forbidden('Account is deactivated', 'ACCOUNT_DEACTIVATED');
    }

    req.user = {
      id: String(user._id),
      firebaseUid: user.firebaseUid,
      role: user.role,
      managerId: user.managerId ? String(user.managerId) : null,
      name: user.name,
      email: user.email,
    };

    next();
  } catch (err) {
    next(err);
  }
}
