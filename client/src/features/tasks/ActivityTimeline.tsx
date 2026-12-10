import { MessageSquare } from 'lucide-react';
import type { Priority, TaskActivity, TaskStatus } from '../../types';
import { formatDate, formatRelative } from '../../utils/date';
import { PRIORITY_LABELS, STATUS_LABELS } from './labels';

function formatStatus(val?: string): string {
  if (!val) return '';
  return STATUS_LABELS[val as TaskStatus] ?? val;
}

function formatPriority(val?: string): string {
  if (!val) return '';
  return PRIORITY_LABELS[val as Priority] ?? val;
}

function describeActivity(item: TaskActivity): string {
  switch (item.type) {
    case 'created':
      return 'created this task';
    case 'assigned':
      return item.from
        ? `reassigned from ${item.from} to ${item.to ?? ''}`
        : `assigned to ${item.to ?? ''}`;
    case 'status_changed':
      return `changed status from ${formatStatus(item.from)} to ${formatStatus(item.to)}`;
    case 'priority_changed':
      return `changed priority from ${formatPriority(item.from)} to ${formatPriority(item.to)}`;
    case 'deadline_changed':
      return `changed due date from ${formatDate(item.from ?? '')} to ${formatDate(item.to ?? '')}`;
    case 'details_updated':
      return 'updated task details';
    case 'comment_added':
      return 'commented';
  }
}

export function ActivityTimeline({ items }: { items: TaskActivity[] }) {
  if (items.length === 0) {
    return (
      <p className="text-xs text-muted py-2">No activity recorded yet.</p>
    );
  }

  return (
    <ol className="space-y-3">
      {items.map((item) => {
        const actorName = item.actor?.name ?? 'User';
        const isComment = item.type === 'comment_added';

        return (
          <li key={item.id} className="flex gap-2.5 text-xs">
            <div className="mt-1 shrink-0">
              {isComment ? (
                <MessageSquare className="h-3.5 w-3.5 text-accent" />
              ) : (
                <span className="block h-2 w-2 rounded-full bg-border mt-0.5 ml-0.5 mr-1" />
              )}
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-text">
                  <span className="font-medium">{actorName}</span>{' '}
                  <span className="text-muted">{describeActivity(item)}</span>
                </p>
                <time
                  dateTime={item.createdAt}
                  className="text-[11px] text-muted shrink-0"
                >
                  {formatRelative(item.createdAt)}
                </time>
              </div>
              {isComment && item.message ? (
                <div className="p-2.5 bg-surface-muted border border-border rounded text-xs text-text whitespace-pre-wrap break-words">
                  {item.message}
                </div>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
