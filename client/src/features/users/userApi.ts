import { api } from '../../services/api';
import type { Paginated, User } from '../../types';

export interface ListUsersParams {
  search?: string;
  status?: 'active' | 'inactive';
  managerId?: string;
  page?: number;
  limit?: number;
}

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  department?: string;
  phone?: string;
}

export interface UpdateUserPayload {
  name?: string;
  department?: string;
  phone?: string;
}

export async function listAdmins(
  params: ListUsersParams,
  signal?: AbortSignal
): Promise<Paginated<User>> {
  const res = await api.get<Paginated<User>>('/admins', { params, signal });
  return res.data;
}

export async function createAdmin(payload: CreateUserPayload): Promise<User> {
  const res = await api.post<{ data: User }>('/admins', payload);
  return res.data.data;
}

export async function updateAdmin(
  id: string,
  payload: UpdateUserPayload
): Promise<User> {
  const res = await api.patch<{ data: User }>(`/admins/${id}`, payload);
  return res.data.data;
}

export async function setAdminStatus(
  id: string,
  isActive: boolean
): Promise<User> {
  const res = await api.patch<{ data: User }>(`/admins/${id}/status`, {
    isActive,
  });
  return res.data.data;
}

export async function listEmployees(
  params: ListUsersParams,
  signal?: AbortSignal
): Promise<Paginated<User>> {
  const res = await api.get<Paginated<User>>('/employees', { params, signal });
  return res.data;
}

export async function createEmployee(
  payload: CreateUserPayload
): Promise<User> {
  const res = await api.post<{ data: User }>('/employees', payload);
  return res.data.data;
}

export async function updateEmployee(
  id: string,
  payload: UpdateUserPayload
): Promise<User> {
  const res = await api.patch<{ data: User }>(`/employees/${id}`, payload);
  return res.data.data;
}

export async function setEmployeeStatus(
  id: string,
  isActive: boolean
): Promise<User> {
  const res = await api.patch<{ data: User }>(`/employees/${id}/status`, {
    isActive,
  });
  return res.data.data;
}

export interface EmployeeOption {
  id: string;
  name: string;
}

export async function listEmployeeOptions(
  signal?: AbortSignal
): Promise<EmployeeOption[]> {
  const res = await api.get<{ data: EmployeeOption[] }>('/employees/options', {
    signal,
  });
  return res.data.data;
}
