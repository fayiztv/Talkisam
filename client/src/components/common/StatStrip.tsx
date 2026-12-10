import { cn } from '../../utils/cn';

export interface StatItem {
  label: string;
  value: number;
  tone?: 'default' | 'danger';
}

export function StatStrip({ items }: { items: StatItem[] }) {
  return (
    <dl className="grid grid-cols-2 lg:grid-flow-col lg:auto-cols-fr gap-px bg-border border border-border rounded overflow-hidden">
      {items.map((item) => {
        const isDanger = item.tone === 'danger' && item.value > 0;
        return (
          <div key={item.label} className="bg-surface px-4 py-3">
            <dt className="text-xs text-muted truncate">{item.label}</dt>
            <dd
              className={cn(
                'mt-1 text-2xl font-semibold tracking-tight tabular-nums',
                isDanger ? 'text-danger' : 'text-text'
              )}
            >
              {item.value}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
