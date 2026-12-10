import { Edit3, MoreHorizontal, SearchX, UserCheck, Users, UserX } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DropdownMenu } from '../../components/ui/DropdownMenu';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Pagination } from '../../components/ui/Pagination';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { Table, TBody, TD, TH, THead, TR } from '../../components/ui/Table';
import type { ListMeta, User } from '../../types';
import { formatDate } from '../../utils/date';

export interface UsersTableProps {
  users: User[];
  meta: ListMeta | null;
  loading: boolean;
  error: string | null;
  hasActiveFilters: boolean;
  showManager?: boolean;
  canManage: boolean;
  entityLabel: string;
  onRetry: () => void;
  onPageChange: (page: number) => void;
  onEdit: (user: User) => void;
  onToggleStatus: (user: User) => void;
  onCreateClick?: () => void;
}

export function UsersTable({
  users,
  meta,
  loading,
  error,
  hasActiveFilters,
  showManager = false,
  canManage,
  entityLabel,
  onRetry,
  onPageChange,
  onEdit,
  onToggleStatus,
  onCreateClick,
}: UsersTableProps) {
  const colCount = 4 + (showManager ? 1 : 0) + (canManage ? 1 : 0);

  if (loading) {
    return <TableSkeleton rows={5} cols={colCount} />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (users.length === 0) {
    if (hasActiveFilters) {
      return (
        <EmptyState
          icon={<SearchX className="h-4 w-4" />}
          title={`No matching ${entityLabel}`}
          description="Try adjusting your search query or status filter."
        />
      );
    }

    return (
      <EmptyState
        icon={<Users className="h-4 w-4" />}
        title={`No ${entityLabel} yet`}
        description={
          canManage
            ? `Create your first ${entityLabel.slice(0, -1)} to get started.`
            : `No ${entityLabel} have been added yet.`
        }
        action={
          canManage && onCreateClick ? (
            <Button size="sm" onClick={onCreateClick}>
              New {entityLabel.slice(0, -1)}
            </Button>
          ) : undefined
        }
      />
    );
  }

  return (
    <div>
      <Table>
        <THead>
          <TR className="hover:bg-transparent">
            <TH>Name</TH>
            <TH>Department</TH>
            {showManager ? <TH>Manager</TH> : null}
            <TH>Status</TH>
            <TH>Created</TH>
            {canManage ? <TH className="w-12 text-right">Actions</TH> : null}
          </TR>
        </THead>
        <TBody>
          {users.map((u) => (
            <TR key={u.id}>
              <TD>
                <div className="font-medium text-text">{u.name}</div>
                <div className="text-xs text-muted">{u.email}</div>
              </TD>
              <TD className="text-muted">{u.department || '—'}</TD>
              {showManager ? (
                <TD className="text-muted">{u.manager?.name ?? '—'}</TD>
              ) : null}
              <TD>
                <Badge variant={u.isActive ? 'success' : 'danger'}>
                  {u.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </TD>
              <TD className="text-muted whitespace-nowrap">
                {formatDate(u.createdAt)}
              </TD>
              {canManage ? (
                <TD className="text-right">
                  <DropdownMenu
                    align="right"
                    trigger={
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Actions for ${u.name}`}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    }
                    items={[
                      {
                        label: 'Edit',
                        icon: <Edit3 className="h-4 w-4" />,
                        onClick: () => onEdit(u),
                      },
                      u.isActive
                        ? {
                            label: 'Deactivate',
                            icon: <UserX className="h-4 w-4" />,
                            danger: true,
                            onClick: () => onToggleStatus(u),
                          }
                        : {
                            label: 'Reactivate',
                            icon: <UserCheck className="h-4 w-4" />,
                            onClick: () => onToggleStatus(u),
                          },
                    ]}
                  />
                </TD>
              ) : null}
            </TR>
          ))}
        </TBody>
      </Table>

      {meta ? <Pagination meta={meta} onPageChange={onPageChange} /> : null}
    </div>
  );
}
