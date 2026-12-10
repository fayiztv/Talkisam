import { useCallback, useState } from 'react';
import { useFetch } from '../../hooks/useFetch';
import type { ListMeta, User } from '../../types';
import { listAdmins, listEmployees } from './userApi';

export type UserKind = 'admin' | 'employee';
export type StatusFilter = '' | 'active' | 'inactive';

export function useUsersList(kind: UserKind) {
  const [search, setSearchState] = useState('');
  const [status, setStatusState] = useState<StatusFilter>('');
  const [page, setPage] = useState(1);

  const setSearch = useCallback((value: string) => {
    setSearchState(value);
    setPage(1);
  }, []);

  const setStatus = useCallback((value: StatusFilter) => {
    setStatusState(value);
    setPage(1);
  }, []);

  const { data, loading, error, refetch } = useFetch(
    (signal) => {
      const params = {
        search: search.trim() || undefined,
        status: status || undefined,
        page,
        limit: 10,
      };
      return kind === 'admin'
        ? listAdmins(params, signal)
        : listEmployees(params, signal);
    },
    [kind, search, status, page]
  );

  const users: User[] = data?.data ?? [];
  const meta: ListMeta | null = data?.meta ?? null;
  const hasActiveFilters = Boolean(search.trim() || status);

  return {
    users,
    meta,
    loading,
    error,
    refetch,
    search,
    setSearch,
    status,
    setStatus,
    page,
    setPage,
    hasActiveFilters,
  };
}
