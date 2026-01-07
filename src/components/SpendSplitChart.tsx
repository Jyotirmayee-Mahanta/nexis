import { SpendSplit } from '@/types/nexis';
import { cn } from '@/lib/utils';

interface SpendSplitChartProps {
  spendSplit: SpendSplit;
  className?: string;
}

const CATEGORIES = [
  { key: 'needs' as const, label: 'Needs', color: 'bg-score-excellent' },
  { key: 'wants' as const, label: 'Wants', color: 'bg-primary' },
  { key: 'transfers' as const, label: 'Transfers', color: 'bg-score-fair' },
  { key: 'emis' as const, label: 'EMIs', color: 'bg-score-poor' },
];

export function SpendSplitChart({ spendSplit, className }: SpendSplitChartProps) {
  const total = spendSplit.needs + spendSplit.wants + spendSplit.transfers + spendSplit.emis;
  
  return (
    <div className={cn("space-y-4", className)}>
      {/* Stacked bar */}
      <div className="h-4 rounded-full overflow-hidden flex bg-muted">
        {CATEGORIES.map(({ key, color }) => {
          const width = total > 0 ? (spendSplit[key] / total) * 100 : 0;
          return width > 0 ? (
            <div
              key={key}
              className={cn(color, "transition-all duration-500")}
              style={{ width: `${width}%` }}
            />
          ) : null;
        })}
      </div>
      
      {/* Legend */}
      <div className="grid grid-cols-2 gap-3">
        {CATEGORIES.map(({ key, label, color }) => (
          <div key={key} className="flex items-center gap-2">
            <div className={cn("w-3 h-3 rounded-full", color)} />
            <span className="text-sm text-muted-foreground">{label}</span>
            <span className="text-sm font-medium ml-auto">{spendSplit[key]}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
