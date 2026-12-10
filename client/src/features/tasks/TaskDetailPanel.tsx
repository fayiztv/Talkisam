import { useState, type FormEvent } from 'react';
import { Edit3, Send, Trash2 } from 'lucide-react';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ErrorState } from '../../components/ui/ErrorState';
import { Select } from '../../components/ui/Select';
import { Skeleton } from '../../components/ui/Skeleton';
import { SlideOver } from '../../components/ui/SlideOver';
import { Textarea } from '../../components/ui/Textarea';
import { useToast } from '../../contexts/ToastContext';
import { useFetch } from '../../hooks/useFetch';
import { getErrorMessage } from '../../services/api';
import type { Role, Task, TaskStatus } from '../../types';
import { formatDate } from '../../utils/date';
import { ActivityTimeline } from './ActivityTimeline';
import { STATUS_OPTIONS } from './labels';
import {
  addComment,
  getActivity,
  getTask,
  updateTaskStatus,
} from './taskApi';

export interface TaskDetailPanelProps {
  taskId: string | null;
  onClose: () => void;
  onChanged: () => void;
  role: Role;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
}

export function TaskDetailPanel({
  taskId,
  onClose,
  onChanged,
  role,
  onEdit,
  onDelete,
}: TaskDetailPanelProps) {
  const toast = useToast();
  const [comment, setComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const canChangeStatus = role === 'admin' || role === 'employee';
  const canComment = role === 'admin' || role === 'employee';
  const canEditOrDelete = role === 'admin';

  const { data, loading, error, refetch } = useFetch(
    async (signal) => {
      if (!taskId) return null;
      const [task, activity] = await Promise.all([
        getTask(taskId, signal),
        getActivity(taskId, signal),
      ]);
      return { task, activity };
    },
    [taskId]
  );

  const task = data?.task ?? null;
  const activity = data?.activity ?? [];

  const handleStatusChange = async (nextStatus: TaskStatus) => {
    if (!task || task.status === nextStatus) return;
    setUpdatingStatus(true);
    try {
      await updateTaskStatus(task.id, nextStatus);
      toast.success('Status updated');
      refetch();
      onChanged();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAddComment = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = comment.trim();
    if (!task || !trimmed || submittingComment) return;

    setSubmittingComment(true);
    try {
      await addComment(task.id, trimmed);
      setComment('');
      refetch();
      onChanged();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmittingComment(false);
    }
  };

  return (
    <SlideOver
      open={Boolean(taskId)}
      onClose={onClose}
      title={task ? task.title : 'Task details'}
      footer={
        canEditOrDelete && task ? (
          <div className="flex items-center justify-between w-full">
            {onDelete ? (
              <Button
                variant="danger"
                size="sm"
                leftIcon={<Trash2 className="h-4 w-4" />}
                onClick={() => onDelete(task)}
              >
                Delete
              </Button>
            ) : (
              <span />
            )}
            {onEdit ? (
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Edit3 className="h-4 w-4" />}
                onClick={() => onEdit(task)}
              >
                Edit task
              </Button>
            ) : null}
          </div>
        ) : undefined
      }
    >
      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : task ? (
        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <PriorityBadge priority={task.priority} />
              {canChangeStatus ? (
                <div className="w-40">
                  <Select
                    aria-label="Task status"
                    value={task.status}
                    disabled={updatingStatus}
                    onChange={(e) =>
                      void handleStatusChange(e.target.value as TaskStatus)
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
              {task.isOverdue ? <Badge variant="danger">Overdue</Badge> : null}
            </div>

            {task.description ? (
              <p className="text-sm text-text whitespace-pre-wrap break-words bg-surface-muted/50 border border-border rounded p-3">
                {task.description}
              </p>
            ) : (
              <p className="text-xs text-muted italic">No description provided.</p>
            )}
          </div>

          <dl className="grid grid-cols-2 gap-3 text-xs bg-surface border border-border rounded p-3.5">
            <div>
              <dt className="text-muted">Assignee</dt>
              <dd className="mt-0.5 font-medium text-text">
                {task.assignedTo.name}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Due date</dt>
              <dd
                className={
                  task.isOverdue
                    ? 'mt-0.5 font-medium text-danger'
                    : 'mt-0.5 font-medium text-text'
                }
              >
                {formatDate(task.dueDate)}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Created by</dt>
              <dd className="mt-0.5 font-medium text-text">
                {task.createdBy.name}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Created at</dt>
              <dd className="mt-0.5 font-medium text-text">
                {formatDate(task.createdAt)}
              </dd>
            </div>
          </dl>

          <div className="space-y-3 pt-2 border-t border-border">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Activity & comments
            </h3>
            <ActivityTimeline items={activity} />
          </div>

          {canComment ? (
            <form
              onSubmit={handleAddComment}
              className="space-y-2 pt-3 border-t border-border"
            >
              <Textarea
                rows={2}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write a comment..."
                aria-label="Add a comment"
                maxLength={1000}
              />
              <div className="flex justify-end">
                <Button
                  type="submit"
                  size="sm"
                  loading={submittingComment}
                  disabled={!comment.trim()}
                  leftIcon={<Send className="h-3.5 w-3.5" />}
                >
                  Post comment
                </Button>
              </div>
            </form>
          ) : null}
        </div>
      ) : null}
    </SlideOver>
  );
}
