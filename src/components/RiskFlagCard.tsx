import { RiskFlag } from '@/types/nexis';
import { AlertTriangle, TrendingDown, Moon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RiskFlagCardProps {
  flag: RiskFlag;
  index: number;
}

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'low-balance': TrendingDown,
  'bnpl-cluster': AlertTriangle,
  'late-night': Moon,
};

export function RiskFlagCard({ flag, index }: RiskFlagCardProps) {
  const Icon = ICONS[flag.id] || AlertTriangle;
  
  return (
    <div 
      className={cn(
        "flex gap-4 p-4 rounded-lg border transition-all duration-300",
        "animate-fade-up opacity-0",
        flag.severity === 'high' 
          ? "bg-destructive/5 border-destructive/20" 
          : flag.severity === 'medium'
          ? "bg-warning/5 border-warning/20"
          : "bg-muted/50 border-border"
      )}
      style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'forwards' }}
    >
      <div className={cn(
        "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center",
        flag.severity === 'high' 
          ? "bg-destructive/10 text-destructive" 
          : flag.severity === 'medium'
          ? "bg-warning/10 text-warning"
          : "bg-muted text-muted-foreground"
      )}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-foreground">{flag.title}</h4>
        <p className="text-sm text-muted-foreground mt-0.5">{flag.description}</p>
        <p className={cn(
          "text-xs mt-2 italic",
          flag.severity === 'high' ? "text-destructive/80" : "text-muted-foreground"
        )}>
          {flag.prediction}
        </p>
      </div>
    </div>
  );
}
