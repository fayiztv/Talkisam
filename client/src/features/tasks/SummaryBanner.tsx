import { CheckCircle2, Clock } from 'lucide-react';
import { Skeleton } from '../../components/ui/Skeleton';
import type { TaskSummary } from '../../types';

export interface SummaryBannerProps {
  summary: TaskSummary | null;
  loading: boolean;
  error: string | null;
}

export function SummaryBanner({ summary, loading, error }: SummaryBannerProps) {
  if (loading) {
    return <Skeleton className="h-10 w-full" />;
  }

  if (error || !summary) {
    return null;
  }

  const { total, pending, overdue } = summary;
  const allCaughtUp = pending === 0 && overdue === 0;

  return (
    <div className="bg-surface border border-border rounded px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
      <div className="flex items-center gap-2 text-text min-w-0">
        {allCaughtUp ? (
          <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
        ) : (
          <Clock className="h-4 w-4 text-muted shrink-0" />
        )}
        <p className="truncate">
          {allCaughtUp ? (
            "You're all caught up."
          ) : (
            <>
              {'You have '}
              {pending > 0 ? (
                <span>
                  {pending} pending {pending === 1 ? 'task' : 'tasks'}
                </span>
              ) : null}
              {pending > 0 && overdue > 0 ? ' and ' : null}
              {overdue > 0 ? (
                <>
                  <span className="text-danger font-medium">{overdue}</span>
                  <span>
                    {' '}
                    overdue {overdue === 1 ? 'task' : 'tasks'}
                  </span>
                </>
              ) : null}
              .
            </>
          )}
        </p>
      </div>
      <span className="text-muted shrink-0">{total} assigned in total</span>
    </div>
  );
}
