import { cn } from '../../utils/cn';
import { Table, TBody, TD, TH, THead, TR } from './Table';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse bg-surface-muted rounded', className)}
    />
  );
}

export interface TableSkeletonProps {
  rows?: number;
  cols?: number;
}

export function TableSkeleton({ rows = 5, cols = 4 }: TableSkeletonProps) {
  return (
    <Table>
      <THead>
        <TR className="hover:bg-transparent">
          {Array.from({ length: cols }).map((_, colIdx) => (
            <TH key={colIdx}>
              <Skeleton className="h-3.5 w-20" />
            </TH>
          ))}
        </TR>
      </THead>
      <TBody>
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <TR key={rowIdx} className="hover:bg-transparent">
            {Array.from({ length: cols }).map((_, colIdx) => (
              <TD key={colIdx}>
                <Skeleton className="h-4 w-full max-w-[140px]" />
              </TD>
            ))}
          </TR>
        ))}
      </TBody>
    </Table>
  );
}
