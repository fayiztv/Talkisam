import mongoose from 'mongoose';
import { Task, type TaskStatus } from '../models/Task.js';
import { TaskActivity, type ActivityType } from '../models/TaskActivity.js';
import { User } from '../models/User.js';
import type { AuthUser } from '../types/express.js';

export interface DashboardStats {
  totalAdmins?: number;
  totalEmployees: number;
  totalTasks: number;
  pending: number;
  inProgress: number;
  completed: number;
  overdue: number;
}

export interface RecentActivityItem {
  id: string;
  type: ActivityType;
  from?: string;
  to?: string;
  message?: string;
  actor: { id: string; name: string };
  task: { id: string; title: string };
  createdAt: Date;
}

export interface DashboardResponse {
  scope: 'global' | 'team';
  stats: DashboardStats;
  recentActivity: RecentActivityItem[];
}

interface StatusBucket {
  _id: TaskStatus;
  count: number;
  overdue: number;
}

interface LeanRecentActivityRow {
  _id: unknown;
  type: ActivityType;
  from?: string;
  to?: string;
  message?: string;
  actorId: { _id: unknown; name: string } | null;
  taskId: { _id: unknown; title: string } | null;
  createdAt: Date;
}

export async function getDashboard(actor: AuthUser): Promise<DashboardResponse> {
  const isGlobal = actor.role === 'superAdmin';
  const now = new Date();

  const taskMatch = isGlobal
    ? {}
    : { createdBy: new mongoose.Types.ObjectId(actor.id) };

  const activityFilter = isGlobal ? {} : { managerId: actor.id };

  const employeeFilter = isGlobal
    ? { role: 'employee' as const }
    : { role: 'employee' as const, managerId: actor.id };

  const [totalAdmins, totalEmployees, statusBuckets, activityRows] =
    await Promise.all([
      isGlobal ? User.countDocuments({ role: 'admin' }) : Promise.resolve(undefined),
      User.countDocuments(employeeFilter),
      Task.aggregate<StatusBucket>([
        { $match: taskMatch },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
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
      ]),
      TaskActivity.find(activityFilter)
        .sort({ createdAt: -1, _id: -1 })
        .limit(10)
        .populate('actorId', 'name')
        .populate('taskId', 'title')
        .lean<LeanRecentActivityRow[]>(),
    ]);

  let pending = 0;
  let inProgress = 0;
  let completed = 0;
  let overdue = 0;

  for (const bucket of statusBuckets) {
    if (bucket._id === 'pending') pending = bucket.count;
    else if (bucket._id === 'in_progress') inProgress = bucket.count;
    else if (bucket._id === 'completed') completed = bucket.count;
    overdue += bucket.overdue;
  }

  const totalTasks = pending + inProgress + completed;

  const recentActivity: RecentActivityItem[] = [];
  for (const row of activityRows) {
    if (!row.taskId || !row.actorId) {
      continue;
    }
    recentActivity.push({
      id: String(row._id),
      type: row.type,
      ...(row.from !== undefined ? { from: row.from } : {}),
      ...(row.to !== undefined ? { to: row.to } : {}),
      ...(row.message !== undefined ? { message: row.message } : {}),
      actor: {
        id: String(row.actorId._id),
        name: row.actorId.name,
      },
      task: {
        id: String(row.taskId._id),
        title: row.taskId.title,
      },
      createdAt: row.createdAt,
    });
  }

  return {
    scope: isGlobal ? 'global' : 'team',
    stats: {
      ...(totalAdmins !== undefined ? { totalAdmins } : {}),
      totalEmployees,
      totalTasks,
      pending,
      inProgress,
      completed,
      overdue,
    },
    recentActivity,
  };
}
