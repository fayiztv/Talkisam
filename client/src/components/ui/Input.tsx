import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { error = false, className, ...props },
  ref
) {
  return (
    <input
      ref={ref}
      aria-invalid={error || undefined}
      className={cn(
        'w-full h-9 px-3 text-sm bg-surface text-text placeholder:text-muted border rounded transition-colors',
        'focus:outline-none focus:ring-2 focus:ring-offset-0',
        error
          ? 'border-danger focus:ring-danger/30'
          : 'border-border focus:border-accent focus:ring-accent/30',
        'disabled:bg-surface-muted disabled:text-muted disabled:cursor-not-allowed',
        className
      )}
      {...props}
    />
  );
});
