import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { z } from 'zod';
import { Button } from '../../components/ui/Button';
import { Field } from '../../components/ui/Field';
import { Input } from '../../components/ui/Input';
import { Spinner } from '../../components/ui/Spinner';
import { useAuth } from '../../contexts/AuthContext';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { user, loading, authError, login, clearAuthError } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: 'tvfayiztv@gmail.com', password: '123456' },
  });

  useEffect(() => {
    document.title = 'Sign in · Talkisam';
    return () => {
      clearAuthError();
    };
  }, [clearAuthError]);

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <Spinner size="lg" className="text-muted" />
      </div>
    );
  }

  if (user) {
    const target = user.role === 'employee' ? '/tasks' : '/dashboard';
    return <Navigate to={target} replace />;
  }

  const displayError = submitError ?? authError;

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitError(null);
    try {
      await login(values.email, values.password);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to sign in.');
    }
  };

  return (
    <div className="min-h-screen bg-bg text-text flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-surface border border-border rounded-lg p-6 space-y-5">
        <div>
          <h1 className="text-lg font-semibold text-text tracking-tight">
            Sign in to Talkisam
          </h1>
          <p className="mt-1 text-xs text-muted">
            Enter your work email and password to continue.
          </p>
        </div>

        {displayError ? (
          <div
            role="alert"
            className="flex items-start gap-2 p-3 text-xs text-danger bg-danger/10 border border-danger/30 rounded"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{displayError}</span>
          </div>
        ) : null}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field
            label="Email"
            htmlFor="login-email"
            error={errors.email?.message}
          >
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              error={Boolean(errors.email)}
              {...register('email')}
            />
          </Field>

          <Field
            label="Password"
            htmlFor="login-password"
            error={errors.password?.message}
          >
            <Input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              error={Boolean(errors.password)}
              {...register('password')}
            />
          </Field>

          <Button
            type="submit"
            loading={isSubmitting}
            className="w-full"
          >
            Sign in
          </Button>
        </form>
      </div>
    </div>
  );
}
