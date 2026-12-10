import mongoose, { type FilterQuery, type SortOrder } from 'mongoose';
import { Task, type ITaskDocument, type Priority, type TaskStatus } from '../models/Task.js';
import { TaskActivity } from '../models/TaskActivity.js';
import { User } from '../models/User.js';
import type { AuthUser } from '../types/express.js';
import { ApiError } from '../utils/ApiError.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { buildMeta, type PaginationMeta } from '../utils/pagination.js';
import type {
  CreateTaskInput,
  ListTasksQuery,
  UpdateTaskInput,
} from '../validators/task.validators.js';
import {
  deleteTaskActivities,
  listTaskActivities,
  mapActivityRow,
  recordActivities,
  type ActivityDto,
  type ActivityEntryInput,
} from './activity.service.js';

export interface TaskDto {
  id: string;
  title: string;
  description: string;
  assignedTo: { id: string; name: string; email: string };
  createdBy: { id: string; name: string };
  priority: Priority;
  status: TaskStatus;
  dueDate: Date;
  completedAt: Date | null;
  isOverdue: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaskSummaryDto {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  overdue: number;
}

interface LeanTaskRow {
  _id: unknown;
  title: string;
  description: string;
  assignedTo: { _id: unknown; name: string; email: string };
  createdBy: { _id: unknown; name: string };
  priority: Priority;
  status: TaskStatus;
  dueDate: Date;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export function taskScope(user: AuthUser): FilterQuery<ITaskDocument> {
  if (user.role === 'superAdmin') {
    return {};
  }
  if (user.role === 'admin') {
    return { createdBy: user.id };
  }
  return { assignedTo: user.id };
}

function computeIsOverdue(status: TaskStatus, dueDate: Date): boolean {
  return status !== 'completed' && dueDate.getTime() < Date.now();
}

function mapTaskRow(row: LeanTaskRow): TaskDto {
  return {
    id: String(row._id),
    title: row.title,
    description: row.description,
    assignedTo: {
      id: String(row.assignedTo._id),
      name: row.assignedTo.name,
      email: row.assignedTo.email,
    },
    createdBy: {
      id: String(row.createdBy._id),
      name: row.createdBy.name,
    },
    priority: row.priority,
    status: row.status,
    dueDate: row.dueDate,
    completedAt: row.completedAt,
    isOverdue: computeIsOverdue(row.status, row.dueDate),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

async function validateAssignee(
  assigneeId: string,
  adminId: string
): Promise<{ id: string; name: string; email: string }> {
  const emp = await User.findOne({
    _id: assigneeId,
    role: 'employee',
    isActive: true,
    managerId: adminId,
  })
    .select('_id name email')
    .lean<{ _id: unknown; name: string; email: string } | null>();

  if (!emp) {
    throw ApiError.badRequest('Invalid assignee');
  }

  return {
    id: String(emp._id),
    name: emp.name,
    email: emp.email,
  };
}

async function loadPopulatedTask(
  id: string,
  scope: FilterQuery<ITaskDocument>
): Promise<TaskDto> {
  const row = await Task.findOne({ _id: id, ...scope })
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name')
    .lean<LeanTaskRow | null>();

  if (!row) {
    throw ApiError.notFound('Task not found');
  }

  return mapTaskRow(row);
}

export async function createTask(
  actor: AuthUser,
  input: CreateTaskInput
): Promise<TaskDto> {
  const assignee = await validateAssignee(input.assignedTo, actor.id);

  const task = await Task.create({
    title: input.title,
    description: input.description ?? '',
    assignedTo: assignee.id,
    createdBy: actor.id,
    priority: input.priority ?? 'medium',
    status: 'pending',
    dueDate: new Date(input.dueDate),
    completedAt: null,
  });

  const taskId = String(task._id);
  await recordActivities([
    {
      taskId,
      managerId: actor.id,
      actorId: actor.id,
      type: 'created',
    },
    {
      taskId,
      managerId: actor.id,
      actorId: actor.id,
      type: 'assigned',
      to: assignee.name,
    },
  ]);

  return loadPopulatedTask(taskId, { createdBy: actor.id });
}

export async function getTaskById(
  actor: AuthUser,
  id: string
): Promise<TaskDto> {
  return loadPopulatedTask(id, taskScope(actor));
}

export async function updateTask(
  actor: AuthUser,
  id: string,
  input: UpdateTaskInput
): Promise<TaskDto> {
  const scope = taskScope(actor);
  const task = await Task.findOne({ _id: id, ...scope });
  if (!task) {
    throw ApiError.notFound('Task not found');
  }

  const taskId = String(task._id);
  const managerId = String(task.createdBy);
  const activities: ActivityEntryInput[] = [];

  if (
    input.assignedTo !== undefined &&
    input.assignedTo !== String(task.assignedTo)
  ) {
    const newAssignee = await validateAssignee(input.assignedTo, actor.id);
    const oldAssignee = await User.findById(task.assignedTo)
      .select('name')
      .lean<{ name: string } | null>();

    activities.push({
      taskId,
      managerId,
      actorId: actor.id,
      type: 'assigned',
      from: oldAssignee?.name ?? 'Unknown',
      to: newAssignee.name,
    });
    task.assignedTo = new mongoose.Types.ObjectId(newAssignee.id);
  }

  if (input.priority !== undefined && input.priority !== task.priority) {
    activities.push({
      taskId,
      managerId,
      actorId: actor.id,
      type: 'priority_changed',
      from: task.priority,
      to: input.priority,
    });
    task.priority = input.priority;
  }

  if (input.dueDate !== undefined) {
    const nextDue = new Date(input.dueDate);
    if (nextDue.getTime() !== task.dueDate.getTime()) {
      activities.push({
        taskId,
        managerId,
        actorId: actor.id,
        type: 'deadline_changed',
        from: task.dueDate.toISOString(),
        to: nextDue.toISOString(),
      });
      task.dueDate = nextDue;
    }
  }

  if (input.status !== undefined && input.status !== task.status) {
    activities.push({
      taskId,
      managerId,
      actorId: actor.id,
      type: 'status_changed',
      from: task.status,
      to: input.status,
    });
    task.status = input.status;
    task.completedAt = input.status === 'completed' ? new Date() : null;
  }

  let detailsChanged = false;
  if (input.title !== undefined && input.title !== task.title) {
    task.title = input.title;
    detailsChanged = true;
  }
  if (input.description !== undefined && input.description !== task.description) {
    task.description = input.description;
    detailsChanged = true;
  }
  if (detailsChanged) {
    activities.push({
      taskId,
      managerId,
      actorId: actor.id,
      type: 'details_updated',
    });
  }

  if (activities.length > 0) {
    await task.save();
    await recordActivities(activities);
  }

  return loadPopulatedTask(taskId, scope);
}

export async function updateTaskStatus(
  actor: AuthUser,
  id: string,
  status: TaskStatus
): Promise<TaskDto> {
  const scope = taskScope(actor);
  const task = await Task.findOne({ _id: id, ...scope });
  if (!task) {
    throw ApiError.notFound('Task not found');
  }

  if (task.status === status) {
    return loadPopulatedTask(id, scope);
  }

  const prevStatus = task.status;
  task.status = status;
  task.completedAt = status === 'completed' ? new Date() : null;
  await task.save();

  await recordActivities([
    {
      taskId: String(task._id),
      managerId: String(task.createdBy),
      actorId: actor.id,
      type: 'status_changed',
      from: prevStatus,
      to: status,
    },
  ]);

  return loadPopulatedTask(id, scope);
}

export async function addTaskComment(
  actor: AuthUser,
  id: string,
  message: string
): Promise<ActivityDto> {
  const task = await Task.findOne({ _id: id, ...taskScope(actor) })
    .select('_id createdBy')
    .lean<{ _id: unknown; createdBy: unknown } | null>();

  if (!task) {
    throw ApiError.notFound('Task not found');
  }

  const created = await TaskActivity.create({
    taskId: id,
    managerId: String(task.createdBy),
    actorId: actor.id,
    type: 'comment_added',
    message,
  });

  return mapActivityRow({
    _id: created._id,
    taskId: created.taskId,
    managerId: created.managerId,
    actorId: { _id: actor.id, name: actor.name },
    type: created.type,
    message: created.message,
    createdAt: created.createdAt,
  });
}

export async function getTaskActivity(
  actor: AuthUser,
  id: string
): Promise<ActivityDto[]> {
  const exists = await Task.exists({ _id: id, ...taskScope(actor) });
  if (!exists) {
    throw ApiError.notFound('Task not found');
  }
  return listTaskActivities(id);
}

export async function listTasks(
  actor: AuthUser,
  query: ListTasksQuery
): Promise<{ data: TaskDto[]; meta: PaginationMeta }> {
  const andConditions: FilterQuery<ITaskDocument>[] = [taskScope(actor)];

  if (query.status) {
    andConditions.push({ status: query.status });
  }
  if (query.priority) {
    andConditions.push({ priority: query.priority });
  }
  if (
    query.assignedTo &&
    (actor.role === 'superAdmin' || actor.role === 'admin')
  ) {
    andConditions.push({ assignedTo: query.assignedTo });
  }
  if (query.overdue === 'true') {
    andConditions.push({
      status: { $ne: 'completed' },
      dueDate: { $lt: new Date() },
    });
  }
  if (query.search) {
    andConditions.push({
      title: new RegExp(escapeRegex(query.search), 'i'),
    });
  }

  const filter: FilterQuery<ITaskDocument> =
    andConditions.length === 1 ? andConditions[0]! : { $and: andConditions };

  const sortMap: Record<ListTasksQuery['sort'], Record<string, SortOrder>> = {
    '-createdAt': { createdAt: -1, _id: -1 },
    dueDate: { dueDate: 1, _id: 1 },
    '-dueDate': { dueDate: -1, _id: -1 },
  };
  const sort = sortMap[query.sort];

  const { page, limit } = query;
  const skip = (page - 1) * limit;

  const [rows, total] = await Promise.all([
    Task.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name')
      .lean<LeanTaskRow[]>(),
    Task.countDocuments(filter),
  ]);

  return {
    data: rows.map(mapTaskRow),
    meta: buildMeta(total, page, limit),
  };
}

export async function getTaskSummary(actor: AuthUser): Promise<TaskSummaryDto> {
  const matchStage: Record<string, unknown> = {};
  if (actor.role === 'admin') {
    matchStage.createdBy = new mongoose.Types.ObjectId(actor.id);
  } else if (actor.role === 'employee') {
    matchStage.assignedTo = new mongoose.Types.ObjectId(actor.id);
  }

  const now = new Date();
  const [result] = await Task.aggregate<TaskSummaryDto>([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        pending: {
          $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] },
        },
        inProgress: {
          $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] },
        },
        completed: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
        },
        overdue: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $ne: ['$status', 'completed'] },
                  { $lt: ['$dueDate', now] },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        total: 1,
        pending: 1,
        inProgress: 1,
        completed: 1,
        overdue: 1,
      },
    },
  ]);

  return (
    result ?? {
      total: 0,
      pending: 0,
      inProgress: 0,
      completed: 0,
      overdue: 0,
    }
  );
}

export async function deleteTask(actor: AuthUser, id: string): Promise<void> {
  const deleted = await Task.findOneAndDelete({
    _id: id,
    ...taskScope(actor),
  })
    .select('_id')
    .lean();

  if (!deleted) {
    throw ApiError.notFound('Task not found');
  }

  await deleteTaskActivities(id);
}
