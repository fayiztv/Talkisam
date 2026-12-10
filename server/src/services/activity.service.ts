import { TaskActivity, type ActivityType } from '../models/TaskActivity.js';

export interface ActivityEntryInput {
  taskId: string;
  managerId: string;
  actorId: string;
  type: ActivityType;
  from?: string;
  to?: string;
  message?: string;
}

export interface ActivityDto {
  id: string;
  taskId: string;
  managerId: string;
  actorId: string;
  actor?: { id: string; name: string };
  type: ActivityType;
  from?: string;
  to?: string;
  message?: string;
  createdAt: Date;
}

interface LeanActivityRow {
  _id: unknown;
  taskId: unknown;
  managerId: unknown;
  actorId: { _id: unknown; name: string } | unknown;
  type: ActivityType;
  from?: string;
  to?: string;
  message?: string;
  createdAt: Date;
}

export function mapActivityRow(row: LeanActivityRow): ActivityDto {
  const isPopulatedActor =
    row.actorId !== null &&
    typeof row.actorId === 'object' &&
    'name' in (row.actorId as Record<string, unknown>);

  let actorId: string;
  let actor: { id: string; name: string } | undefined;

  if (isPopulatedActor) {
    const pop = row.actorId as { _id: unknown; name: string };
    actorId = String(pop._id);
    actor = { id: actorId, name: pop.name };
  } else {
    actorId = String(row.actorId);
  }

  return {
    id: String(row._id),
    taskId: String(row.taskId),
    managerId: String(row.managerId),
    actorId,
    ...(actor ? { actor } : {}),
    type: row.type,
    ...(row.from !== undefined ? { from: row.from } : {}),
    ...(row.to !== undefined ? { to: row.to } : {}),
    ...(row.message !== undefined ? { message: row.message } : {}),
    createdAt: row.createdAt,
  };
}

export async function recordActivities(entries: ActivityEntryInput[]): Promise<void> {
  if (entries.length === 0) return;
  await TaskActivity.insertMany(entries);
}

export async function listTaskActivities(taskId: string): Promise<ActivityDto[]> {
  const rows = await TaskActivity.find({ taskId })
    .sort({ createdAt: 1, _id: 1 })
    .limit(200)
    .populate('actorId', 'name')
    .lean<LeanActivityRow[]>();

  return rows.map(mapActivityRow);
}

export async function deleteTaskActivities(taskId: string): Promise<void> {
  await TaskActivity.deleteMany({ taskId });
}
