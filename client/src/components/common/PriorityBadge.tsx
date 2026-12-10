import type { ReactNode } from 'react';
import { AlertOctagon, ArrowDown, ArrowRight, ArrowUp } from 'lucide-react';
import type { Priority } from '../../types';
import { Badge, type BadgeVariant } from '../ui/Badge';

const priorityConfig: Record<
  Priority,
  { label: string; variant: BadgeVariant; icon: ReactNode }
> = {
  low: {
    label: 'Low',
    variant: 'neutral',
    icon: <ArrowDown className="h-3.5 w-3.5" />,
  },
  medium: {
    label: 'Medium',
    variant: 'info',
    icon: <ArrowRight className="h-3.5 w-3.5" />,
  },
  high: {
    label: 'High',
    variant: 'warning',
    icon: <ArrowUp className="h-3.5 w-3.5" />,
  },
  urgent: {
    label: 'Urgent',
    variant: 'danger',
    icon: <AlertOctagon className="h-3.5 w-3.5" />,
  },
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  const cfg = priorityConfig[priority];
  return (
    <Badge variant={cfg.variant}>
      {cfg.icon}
      <span>{cfg.label}</span>
    </Badge>
  );
}
