export type Role = 'superAdmin' | 'admin' | 'employee';

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export type TaskStatus = 'pending' | 'in_progress' | 'completed';

export type ActivityType =
  | 'created'
  | 'assigned'
  | 'status_changed'
  | 'priority_changed'
  | 'deadline_changed'
  | 'details_updated'
  | 'comment_added';

export interface UserRef {
  id: string;
  name: string;
}

export interface AssigneeRef {
  id: string;
  name: string;
  email: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  managerId: string | null;
  manager?: UserRef | null;
  department: string;
  phone?: string;
  isActive: boolean;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedTo: AssigneeRef;
  createdBy: UserRef;
  priority: Priority;
  status: TaskStatus;
  dueDate: string;
  completedAt: string | null;
  isOverdue: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TaskActivity {
  id: string;
  taskId: string;
  managerId: string;
  actorId: string;
  actor?: UserRef;
  type: ActivityType;
  from?: string;
  to?: string;
  message?: string;
  createdAt: string;
}

export interface ListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: ListMeta;
}

export interface TaskSummary {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  overdue: number;
}

export interface DashboardStats {
  totalAdmins?: number;
  totalEmployees: number;
  totalTasks: number;
  pending: number;
  inProgress: number;
  completed: number;
  overdue: number;
}

export interface DashboardActivityItem {
  id: string;
  type: ActivityType;
  from?: string;
  to?: string;
  message?: string;
  actor: UserRef;
  task: { id: string; title: string };
  createdAt: string;
}

export interface DashboardData {
  scope: 'global' | 'team';
  stats: DashboardStats;
  recentActivity: DashboardActivityItem[];
}
