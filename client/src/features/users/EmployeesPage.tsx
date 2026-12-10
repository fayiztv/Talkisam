import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { SearchInput } from '../../components/common/SearchInput';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Select } from '../../components/ui/Select';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { getErrorMessage } from '../../services/api';
import type { User } from '../../types';
import { setEmployeeStatus } from './userApi';
import { UserFormModal } from './UserFormModal';
import { UsersTable } from './UsersTable';
import { useUsersList, type StatusFilter } from './useUsersList';

export default function EmployeesPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const canManage = user?.role === 'admin';
  const showManager = user?.role === 'superAdmin';

  const {
    users,
    meta,
    loading,
    error,
    refetch,
    search,
    setSearch,
    status,
    setStatus,
    setPage,
    hasActiveFilters,
  } = useUsersList('employee');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<User | null>(null);

  useEffect(() => {
    if (canManage && searchParams.get('new') === '1') {
      setEditingUser(null);
      setModalOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('new');
      setSearchParams(next, { replace: true });
    }
  }, [canManage, searchParams, setSearchParams]);

  const openCreate = () => {
    setEditingUser(null);
    setModalOpen(true);
  };

  const openEdit = (target: User) => {
    setEditingUser(target);
    setModalOpen(true);
  };

  const handleToggleStatus = async (target: User) => {
    if (!canManage) return;
    if (target.isActive) {
      setDeactivateTarget(target);
      return;
    }

    try {
      await setEmployeeStatus(target.id, true);
      toast.success(`${target.name} reactivated`);
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleConfirmDeactivate = async () => {
    if (!deactivateTarget) return;
    try {
      await setEmployeeStatus(deactivateTarget.id, false);
      toast.success(`${deactivateTarget.name} deactivated`);
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Employees"
        description={
          canManage
            ? 'Manage employees on your team.'
            : 'Directory of all employees across teams.'
        }
        actions={
          canManage ? (
            <Button
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={openCreate}
            >
              New employee
            </Button>
          ) : undefined
        }
      />

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search employees by name or email..."
          className="sm:w-72"
        />
        <Select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value as StatusFilter)}
          className="sm:w-40"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </Select>
      </div>

      <UsersTable
        users={users}
        meta={meta}
        loading={loading}
        error={error}
        hasActiveFilters={hasActiveFilters}
        showManager={showManager}
        canManage={canManage}
        entityLabel="employees"
        onRetry={refetch}
        onPageChange={setPage}
        onEdit={openEdit}
        onToggleStatus={handleToggleStatus}
        onCreateClick={canManage ? openCreate : undefined}
      />

      {canManage ? (
        <>
          <UserFormModal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            kind="employee"
            editingUser={editingUser}
            onSuccess={refetch}
          />

          <ConfirmDialog
            open={Boolean(deactivateTarget)}
            onClose={() => setDeactivateTarget(null)}
            onConfirm={handleConfirmDeactivate}
            title={`Deactivate ${deactivateTarget?.name ?? 'employee'}?`}
            description="They will be signed out immediately and unable to log in until reactivated."
            confirmLabel="Deactivate"
            variant="danger"
          />
        </>
      ) : null}
    </div>
  );
}
