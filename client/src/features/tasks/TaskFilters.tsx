import { SearchInput } from '../../components/common/SearchInput';
import { Select } from '../../components/ui/Select';
import type { Priority, TaskStatus } from '../../types';
import { cn } from '../../utils/cn';
import type { EmployeeOption } from '../users/userApi';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from './labels';
import type { TaskSort } from './taskApi';

export interface TaskFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: TaskStatus | '';
  onStatusChange: (value: TaskStatus | '') => void;
  priority: Priority | '';
  onPriorityChange: (value: Priority | '') => void;
  assignedTo?: string;
  onAssignedToChange?: (value: string) => void;
  employeeOptions?: EmployeeOption[];
  showAssigneeFilter?: boolean;
  overdue: boolean;
  onOverdueChange: (value: boolean) => void;
  sort: TaskSort;
  onSortChange: (value: TaskSort) => void;
}

export function TaskFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  assignedTo = '',
  onAssignedToChange,
  employeeOptions = [],
  showAssigneeFilter = false,
  overdue,
  onOverdueChange,
  sort,
  onSortChange,
}: TaskFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <SearchInput
        value={search}
        onChange={onSearchChange}
        placeholder="Search tasks by title..."
        className="w-full sm:w-64"
      />

      <Select
        aria-label="Filter by status"
        value={status}
        onChange={(e) => onStatusChange(e.target.value as TaskStatus | '')}
        className="w-full sm:w-36"
      >
        <option value="">All statuses</option>
        {STATUS_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </Select>

      <Select
        aria-label="Filter by priority"
        value={priority}
        onChange={(e) => onPriorityChange(e.target.value as Priority | '')}
        className="w-full sm:w-36"
      >
        <option value="">All priorities</option>
        {PRIORITY_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </Select>

      {showAssigneeFilter && onAssignedToChange ? (
        <Select
          aria-label="Filter by assignee"
          value={assignedTo}
          onChange={(e) => onAssignedToChange(e.target.value)}
          className="w-full sm:w-44"
        >
          <option value="">All assignees</option>
          {employeeOptions.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.name}
            </option>
          ))}
        </Select>
      ) : null}

      <button
        type="button"
        aria-pressed={overdue}
        onClick={() => onOverdueChange(!overdue)}
        className={cn(
          'h-9 px-3 text-xs font-medium border rounded transition-colors',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
          overdue
            ? 'bg-danger/10 text-danger border-danger/40'
            : 'bg-surface text-muted border-border hover:bg-surface-muted hover:text-text'
        )}
      >
        Overdue only
      </button>

      <Select
        aria-label="Sort tasks"
        value={sort}
        onChange={(e) => onSortChange(e.target.value as TaskSort)}
        className="w-full sm:w-40"
      >
        <option value="-createdAt">Newest first</option>
        <option value="dueDate">Due soonest</option>
        <option value="-dueDate">Due latest</option>
      </Select>
    </div>
  );
}
