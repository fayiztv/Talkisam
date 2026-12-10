import { AlertTriangle } from 'lucide-react';
import { Button } from './Button';

export interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center text-center py-10 px-4 bg-surface border border-danger/30 rounded"
    >
      <div className="mb-2.5 p-2 rounded bg-danger/10 text-danger">
        <AlertTriangle className="h-4 w-4" />
      </div>
      <p className="text-sm font-medium text-text">Something went wrong</p>
      <p className="mt-1 text-xs text-muted max-w-md">{message}</p>
      {onRetry ? (
        <div className="mt-4">
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Retry
          </Button>
        </div>
      ) : null}
    </div>
  );
}
