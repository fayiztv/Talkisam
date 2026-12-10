import { api } from '../../services/api';
import type { DashboardData } from '../../types';

export async function getDashboard(
  signal?: AbortSignal
): Promise<DashboardData> {
  const res = await api.get<{ data: DashboardData }>('/dashboard', { signal });
  return res.data.data;
}
