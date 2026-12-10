import type { TaskStatus } from '../../types';
import { cn } from '../../utils/cn';
import { Badge, type BadgeVariant } from '../ui/Badge';

const statusConfig: Record<
  TaskStatus,
  { label: string; variant: BadgeVariant; dotClass: string }
> = {
  pending: {
    label: 'Pending',
    variant: 'neutral',
    dotClass: 'bg-muted',
  },
  in_progress: {
    label: 'In progress',
    variant: 'info',
    dotClass: 'bg-info',
  },
  completed: {
    label: 'Completed',
    variant: 'success',
    dotClass: 'bg-success',
  },
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  const cfg = statusConfig[status];
  return (
    <Badge variant={cfg.variant}>
      <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', cfg.dotClass)} />
      <span>{cfg.label}</span>
    </Badge>
  );
}
