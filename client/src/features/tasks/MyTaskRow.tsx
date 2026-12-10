import { PriorityBadge } from '../../components/common/PriorityBadge';
import { Select } from '../../components/ui/Select';
import type { Task, TaskStatus } from '../../types';
import { formatDate } from '../../utils/date';
import { STATUS_OPTIONS } from './labels';

export interface MyTaskRowProps {
  task: Task;
  onOpen: (id: string) => void;
  onStatusChange: (task: Task, status: TaskStatus) => void;
}

export function MyTaskRow({ task, onOpen, onStatusChange }: MyTaskRowProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen(task.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(task.id);
        }
      }}
      className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-surface-muted transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
    >
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center gap-2 min-w-0">
          <PriorityBadge priority={task.priority} />
          <span className="text-sm font-medium text-text truncate">
            {task.title}
          </span>
        </div>
        {task.description ? (
          <p className="hidden sm:block text-xs text-muted truncate">
            {task.description}
          </p>
        ) : null}
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
        <div className="text-xs whitespace-nowrap text-left sm:text-right">
          <span
            className={
              task.isOverdue ? 'text-danger font-medium' : 'text-muted'
            }
          >
            {formatDate(task.dueDate)}
          </span>
          {task.isOverdue ? (
            <span className="ml-1.5 text-[11px] font-medium text-danger">
              Overdue
            </span>
          ) : null}
        </div>

        <div
          className="w-36"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <Select
            aria-label={`Status for ${task.title}`}
            value={task.status}
            onChange={(e) =>
              onStatusChange(task, e.target.value as TaskStatus)
            }
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>
      </div>
    </div>
  );
}
