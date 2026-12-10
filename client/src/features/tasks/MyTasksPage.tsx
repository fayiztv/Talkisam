import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckSquare, SearchX } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { SearchInput } from '../../components/common/SearchInput';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Pagination } from '../../components/ui/Pagination';
import { Select } from '../../components/ui/Select';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../contexts/ToastContext';
import { useFetch } from '../../hooks/useFetch';
import { getErrorMessage } from '../../services/api';
import type { Priority, Task, TaskStatus } from '../../types';
import { cn } from '../../utils/cn';
import { PRIORITY_OPTIONS } from './labels';
import { MyTaskRow } from './MyTaskRow';
import { SummaryBanner } from './SummaryBanner';
import { getSummary, listTasks, updateTaskStatus } from './taskApi';
import { TaskDetailPanel } from './TaskDetailPanel';

type StatusTab = '' | TaskStatus;

export default function MyTasksPage() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedTaskId = searchParams.get('task');

  const [search, setSearchState] = useState('');
  const [status, setStatusState] = useState<StatusTab>('');
  const [priority, setPriorityState] = useState<Priority | ''>('');
  const [page, setPage] = useState(1);

  const setSearch = useCallback((value: string) => {
    setSearchState(value);
    setPage(1);
  }, []);

  const setStatus = useCallback((value: StatusTab) => {
    setStatusState(value);
    setPage(1);
  }, []);

  const setPriority = useCallback((value: Priority | '') => {
    setPriorityState(value);
    setPage(1);
  }, []);

  const {
    data: summary,
    loading: summaryLoading,
    error: summaryError,
    refetch: refetchSummary,
  } = useFetch((signal) => getSummary(signal), []);

  const {
    data: tasksRes,
    loading: tasksLoading,
    error: tasksError,
    refetch: refetchTasks,
  } = useFetch(
    (signal) =>
      listTasks(
        {
          search: search.trim() || undefined,
          status: status || undefined,
          priority: priority || undefined,
          sort: 'dueDate',
          page,
          limit: 10,
        },
        signal
      ),
    [search, status, priority, page]
  );

  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    setTasks(tasksRes?.data ?? []);
  }, [tasksRes]);

  const meta = tasksRes?.meta ?? null;
  const hasActiveFilters = Boolean(search.trim() || status || priority);

  const openTaskPanel = (id: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('task', id);
    setSearchParams(next);
  };

  const closeTaskPanel = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('task');
    setSearchParams(next, { replace: true });
  };

  const handleStatusChange = async (task: Task, nextStatus: TaskStatus) => {
    if (task.status === nextStatus) return;
    const prevTasks = tasks;

    setTasks((curr) =>
      curr.map((item) =>
        item.id === task.id
          ? {
              ...item,
              status: nextStatus,
              isOverdue:
                nextStatus !== 'completed' &&
                new Date(item.dueDate).getTime() < Date.now(),
            }
          : item
      )
    );

    try {
      const updated = await updateTaskStatus(task.id, nextStatus);
      setTasks((curr) =>
        curr.map((item) => (item.id === updated.id ? updated : item))
      );
      toast.success('Status updated');
      refetchSummary();
    } catch (err) {
      setTasks(prevTasks);
      toast.error(getErrorMessage(err));
    }
  };

  const tabs: Array<{ value: StatusTab; label: string; count?: number }> = [
    { value: '', label: 'All', count: summary?.total },
    { value: 'pending', label: 'Pending', count: summary?.pending },
    { value: 'in_progress', label: 'In progress', count: summary?.inProgress },
    { value: 'completed', label: 'Completed', count: summary?.completed },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="My Tasks"
        description="Track your assigned tasks and update their progress."
      />

      <SummaryBanner
        summary={summary}
        loading={summaryLoading}
        error={summaryError}
      />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        <div
          role="tablist"
          aria-label="Filter tasks by status"
          className="flex items-center gap-1 overflow-x-auto bg-surface border border-border rounded p-1 shrink-0"
        >
          {tabs.map((tab) => {
            const active = status === tab.value;
            return (
              <button
                key={tab.label}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatus(tab.value)}
                className={cn(
                  'px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                  active
                    ? 'bg-surface-muted text-text'
                    : 'text-muted hover:text-text'
                )}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined ? (
                  <span className="ml-1.5 text-[11px] text-muted">
                    {tab.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search my tasks..."
            className="sm:w-64"
          />
          <Select
            aria-label="Filter by priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority | '')}
            className="sm:w-36"
          >
            <option value="">All priorities</option>
            {PRIORITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {tasksLoading ? (
        <div className="bg-surface border border-border rounded divide-y divide-border">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="p-4 flex items-center justify-between gap-4">
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-56" />
                <Skeleton className="h-3 w-80" />
              </div>
              <Skeleton className="h-8 w-32" />
            </div>
          ))}
        </div>
      ) : tasksError ? (
        <ErrorState message={tasksError} onRetry={refetchTasks} />
      ) : tasks.length === 0 ? (
        hasActiveFilters ? (
          <EmptyState
            icon={<SearchX className="h-4 w-4" />}
            title="No tasks match"
            description="Try adjusting your search or filters."
          />
        ) : (
          <EmptyState
            icon={<CheckSquare className="h-4 w-4" />}
            title="No tasks assigned yet"
            description="Tasks assigned to you by your manager will appear here."
          />
        )
      ) : (
        <div>
          <div className="bg-surface border border-border rounded divide-y divide-border">
            {tasks.map((task) => (
              <MyTaskRow
                key={task.id}
                task={task}
                onOpen={openTaskPanel}
                onStatusChange={(t, nextStatus) =>
                  void handleStatusChange(t, nextStatus)
                }
              />
            ))}
          </div>

          {meta ? <Pagination meta={meta} onPageChange={setPage} /> : null}
        </div>
      )}

      <TaskDetailPanel
        taskId={selectedTaskId}
        onClose={closeTaskPanel}
        onChanged={() => {
          refetchTasks();
          refetchSummary();
        }}
        role="employee"
      />
    </div>
  );
}
