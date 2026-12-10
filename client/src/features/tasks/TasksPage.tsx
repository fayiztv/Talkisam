import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckSquare,
  Edit3,
  MoreHorizontal,
  Plus,
  SearchX,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { DropdownMenu } from '../../components/ui/DropdownMenu';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Pagination } from '../../components/ui/Pagination';
import { Select } from '../../components/ui/Select';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { Table, TBody, TD, TH, THead, TR } from '../../components/ui/Table';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useFetch } from '../../hooks/useFetch';
import { getErrorMessage } from '../../services/api';
import type { Task, TaskStatus } from '../../types';
import { formatDate } from '../../utils/date';
import { listEmployeeOptions } from '../users/userApi';
import { STATUS_OPTIONS } from './labels';
import { deleteTask, updateTaskStatus } from './taskApi';
import { TaskDetailPanel } from './TaskDetailPanel';
import { TaskFilters } from './TaskFilters';
import { TaskFormModal } from './TaskFormModal';
import { useTasksList } from './useTasksList';

export default function TasksPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const isAdmin = user?.role === 'admin';
  const selectedTaskId = searchParams.get('task');

  const {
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
    setPage,
    hasActiveFilters,
  } = useTasksList();

  const { data: employeeOptions } = useFetch(
    async (signal) => (isAdmin ? listEmployeeOptions(signal) : []),
    [isAdmin]
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);

  useEffect(() => {
    if (isAdmin && searchParams.get('new') === '1') {
      setEditingTask(null);
      setFormOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('new');
      setSearchParams(next, { replace: true });
    }
  }, [isAdmin, searchParams, setSearchParams]);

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

  const openCreate = () => {
    setEditingTask(null);
    setFormOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setFormOpen(true);
  };

  const handleInlineStatusChange = async (
    task: Task,
    nextStatus: TaskStatus
  ) => {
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
    } catch (err) {
      setTasks(prevTasks);
      toast.error(getErrorMessage(err));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteTask(deleteTarget.id);
      toast.success('Task deleted');
      if (selectedTaskId === deleteTarget.id) {
        closeTaskPanel();
      }
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Tasks"
        description={
          isAdmin
            ? 'Create, assign, and track team deliverables.'
            : 'Read-only view of all tasks across teams.'
        }
        actions={
          isAdmin ? (
            <Button
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={openCreate}
            >
              New task
            </Button>
          ) : undefined
        }
      />

      <TaskFilters
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        priority={priority}
        onPriorityChange={setPriority}
        assignedTo={assignedTo}
        onAssignedToChange={setAssignedTo}
        employeeOptions={employeeOptions ?? []}
        showAssigneeFilter={isAdmin}
        overdue={overdue}
        onOverdueChange={setOverdue}
        sort={sort}
        onSortChange={setSort}
      />

      {loading ? (
        <TableSkeleton rows={5} cols={isAdmin ? 6 : 5} />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : tasks.length === 0 ? (
        hasActiveFilters ? (
          <EmptyState
            icon={<SearchX className="h-4 w-4" />}
            title="No matching tasks"
            description="Try adjusting your search or filter criteria."
          />
        ) : (
          <EmptyState
            icon={<CheckSquare className="h-4 w-4" />}
            title="No tasks yet"
            description={
              isAdmin
                ? 'Create your first task and assign it to an employee.'
                : 'No tasks have been created yet.'
            }
            action={
              isAdmin ? (
                <Button size="sm" onClick={openCreate}>
                  New task
                </Button>
              ) : undefined
            }
          />
        )
      ) : (
        <div>
          <Table>
            <THead>
              <TR className="hover:bg-transparent">
                <TH>Title</TH>
                <TH>Assignee</TH>
                <TH>Status</TH>
                <TH>Priority</TH>
                <TH>Due date</TH>
                {isAdmin ? <TH className="w-12 text-right">Actions</TH> : null}
              </TR>
            </THead>
            <TBody>
              {tasks.map((task) => (
                <TR
                  key={task.id}
                  onClick={() => openTaskPanel(task.id)}
                  className="cursor-pointer"
                >
                  <TD>
                    <div className="font-medium text-text">{task.title}</div>
                  </TD>
                  <TD className="text-muted whitespace-nowrap">
                    {task.assignedTo.name}
                  </TD>
                  <TD onClick={(e) => e.stopPropagation()}>
                    {isAdmin ? (
                      <div className="w-36">
                        <Select
                          aria-label={`Status for ${task.title}`}
                          value={task.status}
                          onChange={(e) =>
                            void handleInlineStatusChange(
                              task,
                              e.target.value as TaskStatus
                            )
                          }
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </Select>
                      </div>
                    ) : (
                      <StatusBadge status={task.status} />
                    )}
                  </TD>
                  <TD>
                    <PriorityBadge priority={task.priority} />
                  </TD>
                  <TD className="whitespace-nowrap">
                    <div
                      className={
                        task.isOverdue ? 'text-danger font-medium' : 'text-muted'
                      }
                    >
                      {formatDate(task.dueDate)}
                    </div>
                    {task.isOverdue ? (
                      <span className="text-[11px] font-medium text-danger">
                        Overdue
                      </span>
                    ) : null}
                  </TD>
                  {isAdmin ? (
                    <TD
                      className="text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <DropdownMenu
                        align="right"
                        trigger={
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Actions for ${task.title}`}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        }
                        items={[
                          {
                            label: 'Edit',
                            icon: <Edit3 className="h-4 w-4" />,
                            onClick: () => openEdit(task),
                          },
                          {
                            label: 'Delete',
                            icon: <Trash2 className="h-4 w-4" />,
                            danger: true,
                            onClick: () => setDeleteTarget(task),
                          },
                        ]}
                      />
                    </TD>
                  ) : null}
                </TR>
              ))}
            </TBody>
          </Table>

          {meta ? <Pagination meta={meta} onPageChange={setPage} /> : null}
        </div>
      )}

      {user ? (
        <TaskDetailPanel
          taskId={selectedTaskId}
          onClose={closeTaskPanel}
          onChanged={refetch}
          role={user.role}
          onEdit={isAdmin ? openEdit : undefined}
          onDelete={isAdmin ? (t) => setDeleteTarget(t) : undefined}
        />
      ) : null}

      {isAdmin ? (
        <>
          <TaskFormModal
            open={formOpen}
            onClose={() => setFormOpen(false)}
            editingTask={editingTask}
            employeeOptions={employeeOptions ?? []}
            onSuccess={refetch}
          />

          <ConfirmDialog
            open={Boolean(deleteTarget)}
            onClose={() => setDeleteTarget(null)}
            onConfirm={handleConfirmDelete}
            title="Delete task?"
            description={`"${deleteTarget?.title ?? 'This task'}" and its activity history will be permanently removed.`}
            confirmLabel="Delete"
            variant="danger"
          />
        </>
      ) : null}
    </div>
  );
}
