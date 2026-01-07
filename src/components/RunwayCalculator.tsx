import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Wallet, CalendarDays, Shield } from 'lucide-react';
import { FinancialRunway } from '@/types/nexis';

interface RunwayCalculatorProps {
  onCalculate: (runway: FinancialRunway) => void;
  runway: FinancialRunway | null;
}

export function RunwayCalculator({ onCalculate, runway }: RunwayCalculatorProps) {
  const [income, setIncome] = useState(runway?.monthlyIncome?.toString() || '');

  const handleIncomeChange = (value: string) => {
    setIncome(value);
    const numValue = parseFloat(value);
    
    if (!isNaN(numValue) && numValue > 0) {
      const dailyBurnRate = numValue / 30;
      const daysRemaining = 30;
      const emergencyBuffer = numValue * 0.15; // 15% buffer suggestion
      
      onCalculate({
        dailyBurnRate: Math.round(dailyBurnRate),
        daysRemaining,
        emergencyBuffer: Math.round(emergencyBuffer),
        monthlyIncome: numValue
      });
    }
  };

  return (
    <Card variant="elevated">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Wallet className="w-5 h-5 text-primary" />
          Financial Runway
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="income" className="text-sm text-muted-foreground">
            Monthly Income / Allowance (₹)
          </Label>
          <Input
            id="income"
            type="number"
            placeholder="Enter amount"
            value={income}
            onChange={(e) => handleIncomeChange(e.target.value)}
            className="text-lg font-medium"
          />
        </div>
        
        {runway && (
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-4 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <CalendarDays className="w-4 h-4" />
                <span className="text-xs">Daily Burn Rate</span>
              </div>
              <p className="text-2xl font-display font-bold text-foreground">
                ₹{runway.dailyBurnRate.toLocaleString()}
              </p>
            </div>
            
            <div className="p-4 rounded-lg bg-primary/5">
              <div className="flex items-center gap-2 text-primary mb-1">
                <Shield className="w-4 h-4" />
                <span className="text-xs">Keep as Buffer</span>
              </div>
              <p className="text-2xl font-display font-bold text-primary">
                ₹{runway.emergencyBuffer.toLocaleString()}
              </p>
            </div>
          </div>
        )}
        
        {runway && (
          <p className="text-sm text-muted-foreground text-center pt-2">
            At current rates, your money lasts <span className="font-semibold text-foreground">{runway.daysRemaining} days</span>
          </p>
        )}
      </CardContent>
    </Card>
  );
}
