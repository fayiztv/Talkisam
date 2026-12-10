import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses: Record<NonNullable<SpinnerProps['size']>, string> = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-6 w-6',
};

export function Spinner({ size = 'md', className }: SpinnerProps) {
  return (
    <Loader2
      aria-hidden="true"
      className={cn('animate-spin text-current', sizeClasses[size], className)}
    />
  );
}
