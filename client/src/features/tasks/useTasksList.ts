import { useCallback, useEffect, useState } from 'react';
import { useFetch } from '../../hooks/useFetch';
import type { ListMeta, Priority, Task, TaskStatus } from '../../types';
import { listTasks, type TaskSort } from './taskApi';

export function useTasksList() {
  const [search, setSearchState] = useState('');
  const [status, setStatusState] = useState<TaskStatus | ''>('');
  const [priority, setPriorityState] = useState<Priority | ''>('');
  const [assignedTo, setAssignedToState] = useState('');
  const [overdue, setOverdueState] = useState(false);
  const [sort, setSortState] = useState<TaskSort>('-createdAt');
  const [page, setPage] = useState(1);

  const setSearch = useCallback((value: string) => {
    setSearchState(value);
    setPage(1);
  }, []);

  const setStatus = useCallback((value: TaskStatus | '') => {
    setStatusState(value);
    setPage(1);
  }, []);

  const setPriority = useCallback((value: Priority | '') => {
    setPriorityState(value);
    setPage(1);
  }, []);

  const setAssignedTo = useCallback((value: string) => {
    setAssignedToState(value);
    setPage(1);
  }, []);

  const setOverdue = useCallback((value: boolean) => {
    setOverdueState(value);
    setPage(1);
  }, []);

  const setSort = useCallback((value: TaskSort) => {
    setSortState(value);
    setPage(1);
  }, []);

  const { data, loading, error, refetch } = useFetch(
    (signal) =>
      listTasks(
        {
          search: search.trim() || undefined,
          status: status || undefined,
          priority: priority || undefined,
          assignedTo: assignedTo || undefined,
          overdue: overdue ? 'true' : undefined,
          sort,
          page,
          limit: 10,
        },
        signal
      ),
    [search, status, priority, assignedTo, overdue, sort, page]
  );

  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    setTasks(data?.data ?? []);
  }, [data]);

  const meta: ListMeta | null = data?.meta ?? null;
  const hasActiveFilters = Boolean(
    search.trim() || status || priority || assignedTo || overdue
  );

  return {
    tasks,
    setTasks,
    meta,
    loading,
    error,
    refetch,
    search,
    setSearch,
    status,
    setStatus,
    priority,
    setPriority,
    assignedTo,
    setAssignedTo,
    overdue,
    setOverdue,
    sort,
    setSort,
    page,
    setPage,
    hasActiveFilters,
  };
}
