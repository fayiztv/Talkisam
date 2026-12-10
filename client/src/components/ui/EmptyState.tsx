import type { ReactNode } from 'react';

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-4 bg-surface border border-border rounded">
      {icon ? (
        <div className="mb-3 p-2.5 rounded bg-surface-muted text-muted border border-border">
          {icon}
        </div>
      ) : null}
      <h3 className="text-sm font-medium text-text">{title}</h3>
      {description ? (
        <p className="mt-1 text-xs text-muted max-w-sm">{description}</p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
