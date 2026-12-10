import { lazy, Suspense } from 'react';
import { Skeleton } from '../../components/ui/Skeleton';
import { useAuth } from '../../contexts/AuthContext';

const TasksPage = lazy(() => import('./TasksPage'));
const MyTasksPage = lazy(() => import('./MyTasksPage'));

export default function TasksEntry() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      }
    >
      {user.role === 'employee' ? <MyTasksPage /> : <TasksPage />}
    </Suspense>
  );
}
