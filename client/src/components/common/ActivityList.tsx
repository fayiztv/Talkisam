import { Link } from 'react-router-dom';
import { Activity } from 'lucide-react';
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
} from '../../features/tasks/labels';
import type {
  DashboardActivityItem,
  Priority,
  TaskStatus,
} from '../../types';
import { formatDate, formatRelative } from '../../utils/date';
import { EmptyState } from '../ui/EmptyState';

function describeAction(item: DashboardActivityItem): string {
  switch (item.type) {
    case 'created':
      return 'created';
    case 'assigned':
      return item.from
        ? `reassigned from ${item.from} to ${item.to ?? ''} on`
        : `assigned ${item.to ?? ''} to`;
    case 'status_changed': {
      const fromLabel =
        STATUS_LABELS[item.from as TaskStatus] ?? item.from ?? '';
      const toLabel = STATUS_LABELS[item.to as TaskStatus] ?? item.to ?? '';
      return `changed status from ${fromLabel} to ${toLabel} on`;
    }
    case 'priority_changed': {
      const fromLabel =
        PRIORITY_LABELS[item.from as Priority] ?? item.from ?? '';
      const toLabel = PRIORITY_LABELS[item.to as Priority] ?? item.to ?? '';
      return `changed priority from ${fromLabel} to ${toLabel} on`;
    }
    case 'deadline_changed':
      return `changed due date from ${formatDate(item.from ?? '')} to ${formatDate(item.to ?? '')} on`;
    case 'details_updated':
      return 'updated details on';
    case 'comment_added':
      return 'commented on';
  }
}

export function ActivityList({ items }: { items: DashboardActivityItem[] }) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={<Activity className="h-4 w-4" />}
        title="No recent activity"
        description="Task updates, assignments, and comments will appear here."
      />
    );
  }

  return (
    <div className="bg-surface border border-border rounded divide-y divide-border">
      {items.map((item) => (
        <div
          key={item.id}
          className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-sm"
        >
          <p className="text-text min-w-0">
            <span className="font-medium">{item.actor.name}</span>{' '}
            <span className="text-muted">{describeAction(item)}</span>{' '}
            <Link
              to={`/tasks?task=${item.task.id}`}
              className="font-medium text-accent hover:underline"
            >
              {item.task.title}
            </Link>
          </p>
          <time
            dateTime={item.createdAt}
            className="text-xs text-muted shrink-0"
          >
            {formatRelative(item.createdAt)}
          </time>
        </div>
      ))}
    </div>
  );
}
