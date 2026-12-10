import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { z } from 'zod';
import { Button } from '../../components/ui/Button';
import { Field } from '../../components/ui/Field';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../contexts/ToastContext';
import { getErrorMessage } from '../../services/api';
import type { User } from '../../types';
import {
  createAdmin,
  createEmployee,
  updateAdmin,
  updateEmployee,
} from './userApi';
import type { UserKind } from './useUsersList';

const createSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  department: z.string().trim().max(80).optional(),
  phone: z.string().trim().max(30).optional(),
});

const editSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email(),
  password: z.string().optional(),
  department: z.string().trim().max(80).optional(),
  phone: z.string().trim().max(30).optional(),
});

type UserFormValues = z.infer<typeof createSchema>;

export interface UserFormModalProps {
  open: boolean;
  onClose: () => void;
  kind: UserKind;
  editingUser: User | null;
  onSuccess: () => void;
}

export function UserFormModal({
  open,
  onClose,
  kind,
  editingUser,
  onSuccess,
}: UserFormModalProps) {
  const toast = useToast();
  const isEdit = Boolean(editingUser);
  const label = kind === 'admin' ? 'admin' : 'employee';

  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UserFormValues>({
    resolver: zodResolver(isEdit ? editSchema : createSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      department: '',
      phone: '',
    },
  });

  useEffect(() => {
    if (!open) return;
    setSubmitError(null);
    setShowPassword(false);

    if (editingUser) {
      reset({
        name: editingUser.name,
        email: editingUser.email,
        password: '',
        department: editingUser.department ?? '',
        phone: editingUser.phone ?? '',
      });
    } else {
      reset({
        name: '',
        email: '',
        password: '',
        department: '',
        phone: '',
      });
    }
  }, [open, editingUser, reset]);

  const onSubmit = async (values: UserFormValues) => {
    setSubmitError(null);
    try {
      if (editingUser) {
        const payload = {
          name: values.name,
          department: values.department ?? '',
          phone: values.phone ?? '',
        };
        if (kind === 'admin') {
          await updateAdmin(editingUser.id, payload);
        } else {
          await updateEmployee(editingUser.id, payload);
        }
        toast.success(`${kind === 'admin' ? 'Admin' : 'Employee'} updated`);
      } else {
        const payload = {
          name: values.name,
          email: values.email,
          password: values.password,
          department: values.department || undefined,
          phone: values.phone || undefined,
        };
        if (kind === 'admin') {
          await createAdmin(payload);
        } else {
          await createEmployee(payload);
        }
        toast.success(`${kind === 'admin' ? 'Admin' : 'Employee'} created`);
      }
      onClose();
      onSuccess();
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        setError('email', { message: getErrorMessage(err) });
        return;
      }
      setSubmitError(getErrorMessage(err));
    }
  };

  return (
    <Modal
      open={open}
      onClose={isSubmitting ? () => undefined : onClose}
      title={isEdit ? `Edit ${label}` : `New ${label}`}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="user-form-modal"
            loading={isSubmitting}
          >
            {isEdit ? 'Save changes' : `Create ${label}`}
          </Button>
        </>
      }
    >
      <form
        id="user-form-modal"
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
          label="Full name"
          htmlFor="user-name"
          error={errors.name?.message}
          required
        >
          <Input
            id="user-name"
            placeholder="Alex Rivera"
            error={Boolean(errors.name)}
            {...register('name')}
          />
        </Field>

        <Field
          label="Email"
          htmlFor="user-email"
          error={errors.email?.message}
          required={!isEdit}
        >
          <Input
            id="user-email"
            type="email"
            placeholder="alex@company.com"
            disabled={isEdit}
            error={Boolean(errors.email)}
            {...register('email')}
          />
        </Field>

        {!isEdit ? (
          <Field
            label="Temporary password"
            htmlFor="user-password"
            hint="Minimum 8 characters"
            error={errors.password?.message}
            required
          >
            <div className="relative">
              <Input
                id="user-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                className="pr-9"
                error={Boolean(errors.password)}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </Field>
        ) : null}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field
            label="Department"
            htmlFor="user-department"
            error={errors.department?.message}
          >
            <Input
              id="user-department"
              placeholder="Operations"
              error={Boolean(errors.department)}
              {...register('department')}
            />
          </Field>

          <Field
            label="Phone"
            htmlFor="user-phone"
            error={errors.phone?.message}
          >
            <Input
              id="user-phone"
              placeholder="+1 555 0100"
              error={Boolean(errors.phone)}
              {...register('phone')}
            />
          </Field>
        </div>
      </form>
    </Modal>
  );
}
