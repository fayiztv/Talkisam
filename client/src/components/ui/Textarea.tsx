import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { error = false, className, rows = 3, ...props },
  ref
) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      aria-invalid={error || undefined}
      className={cn(
        'w-full px-3 py-2 text-sm bg-surface text-text placeholder:text-muted border rounded transition-colors resize-y',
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
