import { Link } from 'react-router-dom';
import { ArrowRight, Plus } from 'lucide-react';
import { ActivityList } from '../../components/common/ActivityList';
import { PageHeader } from '../../components/common/PageHeader';
import { StatStrip, type StatItem } from '../../components/common/StatStrip';
import { Button } from '../../components/ui/Button';
import { ErrorState } from '../../components/ui/ErrorState';
import { Skeleton } from '../../components/ui/Skeleton';
import { useAuth } from '../../contexts/AuthContext';
import { useFetch } from '../../hooks/useFetch';
import { getDashboard } from './dashboardApi';

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-px bg-border border border-border rounded overflow-hidden">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="bg-surface px-4 py-3 space-y-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-7 w-12" />
          </div>
        ))}
      </div>
      <div className="bg-surface border border-border rounded p-4 space-y-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-2.5 w-full" />
      </div>
      <div className="bg-surface border border-border rounded divide-y divide-border">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="px-4 py-3 flex items-center justify-between">
            <Skeleton className="h-4 w-72" />
            <Skeleton className="h-3 w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const { data, loading, error, refetch } = useFetch(
    (signal) => getDashboard(signal),
    []
  );

  const buildStatItems = (): StatItem[] => {
    if (!data) return [];
    const { stats, scope } = data;
    const base: StatItem[] = [
      { label: 'Employees', value: stats.totalEmployees },
      { label: 'Total tasks', value: stats.totalTasks },
      { label: 'Pending', value: stats.pending },
      { label: 'In progress', value: stats.inProgress },
      { label: 'Completed', value: stats.completed },
      { label: 'Overdue', value: stats.overdue, tone: 'danger' },
    ];

    if (scope === 'global') {
      return [
        { label: 'Administrators', value: stats.totalAdmins ?? 0 },
        ...base,
      ];
    }

    return base;
  };

  const totalTasks = data?.stats.totalTasks ?? 0;
  const completedPct =
    totalTasks > 0 ? ((data?.stats.completed ?? 0) / totalTasks) * 100 : 0;
  const inProgressPct =
    totalTasks > 0 ? ((data?.stats.inProgress ?? 0) / totalTasks) * 100 : 0;
  const pendingPct =
    totalTasks > 0 ? ((data?.stats.pending ?? 0) / totalTasks) * 100 : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description={
          user?.role === 'superAdmin'
            ? 'Global overview across all teams and tasks.'
            : 'Overview of your team and task deliverables.'
        }
        actions={
          isAdmin ? (
            <div className="flex flex-wrap items-center gap-2">
              <Link to="/employees?new=1">
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Plus className="h-4 w-4" />}
                >
                  Create employee
                </Button>
              </Link>
              <Link to="/tasks?new=1">
                <Button size="sm" leftIcon={<Plus className="h-4 w-4" />}>
                  Create task
                </Button>
              </Link>
              <Link to="/tasks">
                <Button variant="ghost" size="sm">
                  <span>View all tasks</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          ) : undefined
        }
      />

      {loading ? (
        <DashboardSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : data ? (
        <div className="space-y-6">
          <StatStrip items={buildStatItems()} />

          {totalTasks > 0 ? (
            <section className="bg-surface border border-border rounded p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Task progress
                </h2>
                <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-success" />
                    Completed ({data.stats.completed})
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-info" />
                    In progress ({data.stats.inProgress})
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-muted/50" />
                    Pending ({data.stats.pending})
                  </span>
                </div>
              </div>

              <div
                aria-label="Task progress bar"
                className="h-2.5 w-full bg-surface-muted rounded overflow-hidden flex"
              >
                {completedPct > 0 ? (
                  <div
                    style={{ width: `${completedPct}%` }}
                    className="bg-success h-full"
                  />
                ) : null}
                {inProgressPct > 0 ? (
                  <div
                    style={{ width: `${inProgressPct}%` }}
                    className="bg-info h-full"
                  />
                ) : null}
                {pendingPct > 0 ? (
                  <div
                    style={{ width: `${pendingPct}%` }}
                    className="bg-muted/40 h-full"
                  />
                ) : null}
              </div>
            </section>
          ) : null}

          <section className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Recent activity
            </h2>
            <ActivityList items={data.recentActivity} />
          </section>
        </div>
      ) : null}
    </div>
  );
}
