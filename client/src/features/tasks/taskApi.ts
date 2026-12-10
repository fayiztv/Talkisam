import { api } from '../../services/api';
import type {
  Paginated,
  Priority,
  Task,
  TaskActivity,
  TaskStatus,
  TaskSummary,
} from '../../types';

export type TaskSort = '-createdAt' | 'dueDate' | '-dueDate';

export interface ListTasksParams {
  search?: string;
  status?: TaskStatus;
  priority?: Priority;
  assignedTo?: string;
  overdue?: 'true';
  sort?: TaskSort;
  page?: number;
  limit?: number;
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  assignedTo: string;
  priority?: Priority;
  dueDate: string;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string;
  assignedTo?: string;
  priority?: Priority;
  status?: TaskStatus;
  dueDate?: string;
}

export async function listTasks(
  params: ListTasksParams,
  signal?: AbortSignal
): Promise<Paginated<Task>> {
  const res = await api.get<Paginated<Task>>('/tasks', { params, signal });
  return res.data;
}

export async function getTask(
  id: string,
  signal?: AbortSignal
): Promise<Task> {
  const res = await api.get<{ data: Task }>(`/tasks/${id}`, { signal });
  return res.data.data;
}

export async function createTask(payload: CreateTaskPayload): Promise<Task> {
  const res = await api.post<{ data: Task }>('/tasks', payload);
  return res.data.data;
}

export async function updateTask(
  id: string,
  payload: UpdateTaskPayload
): Promise<Task> {
  const res = await api.patch<{ data: Task }>(`/tasks/${id}`, payload);
  return res.data.data;
}

export async function updateTaskStatus(
  id: string,
  status: TaskStatus
): Promise<Task> {
  const res = await api.patch<{ data: Task }>(`/tasks/${id}/status`, { status });
  return res.data.data;
}

export async function deleteTask(id: string): Promise<void> {
  await api.delete(`/tasks/${id}`);
}

export async function getActivity(
  id: string,
  signal?: AbortSignal
): Promise<TaskActivity[]> {
  const res = await api.get<{ data: TaskActivity[] }>(
    `/tasks/${id}/activity`,
    { signal }
  );
  return res.data.data;
}

export async function addComment(
  id: string,
  message: string
): Promise<TaskActivity> {
  const res = await api.post<{ data: TaskActivity }>(
    `/tasks/${id}/comments`,
    { message }
  );
  return res.data.data;
}

export async function getSummary(signal?: AbortSignal): Promise<TaskSummary> {
  const res = await api.get<{ data: TaskSummary }>('/tasks/summary', {
    signal,
  });
  return res.data.data;
}
