import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../contexts/AuthContext';
import { AppLayout } from '../layouts/AppLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';

const LoginPage = lazy(() => import('../features/auth/LoginPage'));
const DashboardPage = lazy(() => import('../features/dashboard/DashboardPage'));
const AdminsPage = lazy(() => import('../features/users/AdminsPage'));
const EmployeesPage = lazy(() => import('../features/users/EmployeesPage'));
const TasksEntry = lazy(() => import('../features/tasks/TasksEntry'));
const ProfilePage = lazy(() => import('../features/profile/ProfilePage'));
const ForbiddenPage = lazy(() => import('../pages/ForbiddenPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <Spinner size="lg" className="text-muted" />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return (
    <Navigate
      to={user.role === 'employee' ? '/tasks' : '/dashboard'}
      replace
    />
  );
}

function FullScreenFallback() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center">
      <Spinner size="lg" className="text-muted" />
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<FullScreenFallback />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forbidden" element={<ForbiddenPage />} />
        <Route path="/" element={<HomeRedirect />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route element={<RoleRoute allowedRoles={['superAdmin', 'admin']} />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/employees" element={<EmployeesPage />} />
            </Route>

            <Route element={<RoleRoute allowedRoles={['superAdmin']} />}>
              <Route path="/admins" element={<AdminsPage />} />
            </Route>

            <Route path="/tasks" element={<TasksEntry />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
