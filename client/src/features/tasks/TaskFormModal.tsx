import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { z } from 'zod';
import { Button } from '../../components/ui/Button';
import { Field } from '../../components/ui/Field';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';
import { Textarea } from '../../components/ui/Textarea';
import { useToast } from '../../contexts/ToastContext';
import { getErrorMessage } from '../../services/api';
import type { Task } from '../../types';
import { endOfLocalDayISO, toDateInputValue } from '../../utils/date';
import type { EmployeeOption } from '../users/userApi';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from './labels';
import { createTask, updateTask } from './taskApi';

const taskFormSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(120),
  description: z.string().trim().max(2000).optional(),
  assignedTo: z.string().min(1, 'Assignee is required'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  status: z.enum(['pending', 'in_progress', 'completed']).optional(),
  dueDate: z.string().min(1, 'Due date is required'),
});

type TaskFormValues = z.infer<typeof taskFormSchema>;

export interface TaskFormModalProps {
  open: boolean;
  onClose: () => void;
  editingTask: Task | null;
  employeeOptions: EmployeeOption[];
  onSuccess: () => void;
}

export function TaskFormModal({
  open,
  onClose,
  editingTask,
  employeeOptions,
  onSuccess,
}: TaskFormModalProps) {
  const toast = useToast();
  const isEdit = Boolean(editingTask);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: '',
      description: '',
      assignedTo: '',
      priority: 'medium',
      status: 'pending',
      dueDate: '',
    },
  });

  useEffect(() => {
    if (!open) return;
    setSubmitError(null);

    if (editingTask) {
      reset({
        title: editingTask.title,
        description: editingTask.description ?? '',
        assignedTo: editingTask.assignedTo.id,
        priority: editingTask.priority,
        status: editingTask.status,
        dueDate: toDateInputValue(editingTask.dueDate),
      });
    } else {
      reset({
        title: '',
        description: '',
        assignedTo: employeeOptions[0]?.id ?? '',
        priority: 'medium',
        status: 'pending',
        dueDate: '',
      });
    }
  }, [open, editingTask, employeeOptions, reset]);

  const onSubmit = async (values: TaskFormValues) => {
    setSubmitError(null);
    const dueDateIso = endOfLocalDayISO(values.dueDate);

    try {
      if (editingTask) {
        await updateTask(editingTask.id, {
          title: values.title,
          description: values.description ?? '',
          assignedTo: values.assignedTo,
          priority: values.priority,
          status: values.status,
          dueDate: dueDateIso,
        });
        toast.success('Task updated');
      } else {
        await createTask({
          title: values.title,
          description: values.description || undefined,
          assignedTo: values.assignedTo,
          priority: values.priority,
          dueDate: dueDateIso,
        });
        toast.success('Task created');
      }
      onClose();
      onSuccess();
    } catch (err) {
      setSubmitError(getErrorMessage(err));
    }
  };

  return (
    <Modal
      open={open}
      onClose={isSubmitting ? () => undefined : onClose}
      title={isEdit ? 'Edit task' : 'New task'}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="task-form-modal"
            loading={isSubmitting}
            disabled={!isEdit && employeeOptions.length === 0}
          >
            {isEdit ? 'Save changes' : 'Create task'}
          </Button>
        </>
      }
    >
      <form
        id="task-form-modal"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
        noValidate
      >
        {submitError ? (
          <div
            role="alert"
            className="flex items-start gap-2 p-3 text-xs text-danger bg-danger/10 border border-danger/30 rounded"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{submitError}</span>
          </div>
        ) : null}

        <Field
          label="Title"
          htmlFor="task-title"
          error={errors.title?.message}
          required
        >
          <Input
            id="task-title"
            placeholder="Prepare monthly compliance report"
            error={Boolean(errors.title)}
            {...register('title')}
          />
        </Field>

        <Field
          label="Description"
          htmlFor="task-description"
          error={errors.description?.message}
        >
          <Textarea
            id="task-description"
            rows={3}
            placeholder="Add context, acceptance criteria, or links..."
            error={Boolean(errors.description)}
            {...register('description')}
          />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field
            label="Assignee"
            htmlFor="task-assignee"
            error={errors.assignedTo?.message}
            required
          >
            <Select
              id="task-assignee"
              error={Boolean(errors.assignedTo)}
              {...register('assignedTo')}
            >
              <option value="">Select an employee</option>
              {employeeOptions.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name}
                </option>
              ))}
            </Select>
            {employeeOptions.length === 0 ? (
              <p className="text-xs text-muted mt-1">
                No active employees found.{' '}
                <Link
                  to="/employees"
                  onClick={onClose}
                  className="text-accent hover:underline"
                >
                  Add an employee
                </Link>{' '}
                first.
              </p>
            ) : null}
          </Field>

          <Field
            label="Due date"
            htmlFor="task-due-date"
            error={errors.dueDate?.message}
            required
          >
            <Input
              id="task-due-date"
              type="date"
              error={Boolean(errors.dueDate)}
              {...register('dueDate')}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field
            label="Priority"
            htmlFor="task-priority"
            error={errors.priority?.message}
          >
            <Select
              id="task-priority"
              error={Boolean(errors.priority)}
              {...register('priority')}
            >
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </Field>

          {isEdit ? (
            <Field
              label="Status"
              htmlFor="task-status"
              error={errors.status?.message}
            >
              <Select
                id="task-status"
                error={Boolean(errors.status)}
                {...register('status')}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </Select>
            </Field>
          ) : null}
        </div>
      </form>
    </Modal>
  );
}
