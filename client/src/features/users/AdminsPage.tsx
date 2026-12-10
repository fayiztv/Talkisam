import { useState } from 'react';
import { Plus } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { SearchInput } from '../../components/common/SearchInput';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Select } from '../../components/ui/Select';
import { useToast } from '../../contexts/ToastContext';
import { getErrorMessage } from '../../services/api';
import type { User } from '../../types';
import { setAdminStatus } from './userApi';
import { UserFormModal } from './UserFormModal';
import { UsersTable } from './UsersTable';
import { useUsersList, type StatusFilter } from './useUsersList';

export default function AdminsPage() {
  const toast = useToast();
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
  } = useUsersList('admin');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<User | null>(null);

  const openCreate = () => {
    setEditingUser(null);
    setModalOpen(true);
  };

  const openEdit = (target: User) => {
    setEditingUser(target);
    setModalOpen(true);
  };

  const handleToggleStatus = async (target: User) => {
    if (target.isActive) {
      setDeactivateTarget(target);
      return;
    }

    try {
      await setAdminStatus(target.id, true);
      toast.success(`${target.name} reactivated`);
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleConfirmDeactivate = async () => {
    if (!deactivateTarget) return;
    try {
      await setAdminStatus(deactivateTarget.id, false);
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
        title="Admins"
        description="Create and manage team administrators."
        actions={
          <Button
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={openCreate}
          >
            New admin
          </Button>
        }
      />

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search admins by name or email..."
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
        canManage
        entityLabel="admins"
        onRetry={refetch}
        onPageChange={setPage}
        onEdit={openEdit}
        onToggleStatus={handleToggleStatus}
        onCreateClick={openCreate}
      />

      <UserFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        kind="admin"
        editingUser={editingUser}
        onSuccess={refetch}
      />

      <ConfirmDialog
        open={Boolean(deactivateTarget)}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={handleConfirmDeactivate}
        title={`Deactivate ${deactivateTarget?.name ?? 'admin'}?`}
        description="They will be signed out immediately and unable to log in until reactivated."
        confirmLabel="Deactivate"
        variant="danger"
      />
    </div>
  );
}
