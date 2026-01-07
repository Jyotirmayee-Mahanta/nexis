import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScoreRing } from '@/components/ScoreRing';
import { SpendSplitChart } from '@/components/SpendSplitChart';
import { RiskFlagCard } from '@/components/RiskFlagCard';
import { CSVUploader } from '@/components/CSVUploader';
import { RunwayCalculator } from '@/components/RunwayCalculator';
import { DBTReadinessCard } from '@/components/DBTReadinessCard';
import { NexisData, Transaction, FinancialRunway, DBTReadiness } from '@/types/nexis';
import { analyzeBehaviour, detectRiskFlags, parseCSV } from '@/lib/nexis-analyzer';
import { 
  Shield, 
  TrendingUp, 
  AlertTriangle, 
  Wallet, 
  GraduationCap,
  CalendarDays,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function Dashboard() {
  const [data, setData] = useState<NexisData>({
    transactions: [],
    behaviourScore: null,
    riskFlags: [],
    runway: null,
    dbtReadiness: null
  });

  const handleCSVUpload = (content: string) => {
    const transactions = parseCSV(content);
    const behaviourScore = analyzeBehaviour(transactions);
    const riskFlags = detectRiskFlags(transactions);
    
    setData(prev => ({
      ...prev,
      transactions,
      behaviourScore,
      riskFlags
    }));
  };

  const handleClear = () => {
    setData({
      transactions: [],
      behaviourScore: null,
      riskFlags: [],
      runway: data.runway,
      dbtReadiness: data.dbtReadiness
    });
  };

  const handleRunwayUpdate = (runway: FinancialRunway) => {
    setData(prev => ({ ...prev, runway }));
  };

  const handleDBTUpdate = (dbtReadiness: DBTReadiness) => {
    setData(prev => ({ ...prev, dbtReadiness }));
  };

  const hasData = data.transactions.length > 0;
  const totalUnclaimed = data.dbtReadiness?.eligibleSchemes.reduce((s, e) => s + e.estimatedAmount, 0) || 0;
  const isDBTReady = data.dbtReadiness?.aadhaarLinked && data.dbtReadiness?.dbtEnabled && data.dbtReadiness?.kycCompleted;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                <Shield className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-display text-xl font-bold text-foreground">Nexis</h1>
                <p className="text-xs text-muted-foreground">Financial Awareness Dashboard</p>
              </div>
            </div>
            {hasData && (
              <div className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">{data.transactions.length} transactions</span>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="container py-8">
        {/* Upload section */}
        <div className="max-w-md mx-auto mb-8">
          <CSVUploader 
            onUpload={handleCSVUpload} 
            hasData={hasData} 
            onClear={handleClear}
          />
        </div>

        {/* Dashboard Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left column - Score & Split */}
          <div className="lg:col-span-5 space-y-6">
            {/* Behaviour Score Hero */}
            <Card variant="glow" className="overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  UPI Behaviour Score
                </CardTitle>
                <CardDescription>
                  Your financial health at a glance
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center pt-4">
                <ScoreRing 
                  score={data.behaviourScore?.score || 0} 
                  size={180}
                  strokeWidth={14}
                />
                
                {data.behaviourScore && (
                  <div className="w-full mt-6 space-y-2">
                    {data.behaviourScore.explanation.map((line, i) => (
                      <p 
                        key={i} 
                        className={cn(
                          "text-sm text-center animate-fade-up opacity-0",
                          i === 0 ? "text-foreground font-medium" : "text-muted-foreground"
                        )}
                        style={{ animationDelay: `${(i + 1) * 200}ms`, animationFillMode: 'forwards' }}
                      >
                        {line}
                      </p>
                    ))}
                  </div>
                )}
                
                {!data.behaviourScore && (
                  <p className="text-sm text-muted-foreground text-center mt-4">
                    Upload your UPI transactions to see your score
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Spend Split */}
            {data.behaviourScore && (
              <Card variant="elevated">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg">Spend Split</CardTitle>
                </CardHeader>
                <CardContent>
                  <SpendSplitChart spendSplit={data.behaviourScore.spendSplit} />
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right column - Risks & Tools */}
          <div className="lg:col-span-7 space-y-6">
            {/* Quick Stats Row */}
            {(hasData || data.runway || data.dbtReadiness) && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Card variant="ghost" size="sm" className="bg-muted/30 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Score</p>
                  <p className="text-2xl font-display font-bold">
                    {data.behaviourScore?.score || '—'}
                  </p>
                </Card>
                <Card variant="ghost" size="sm" className="bg-muted/30 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Risk Flags</p>
                  <p className={cn(
                    "text-2xl font-display font-bold",
                    data.riskFlags.length > 0 ? "text-warning" : "text-success"
                  )}>
                    {data.riskFlags.length}
                  </p>
                </Card>
                <Card variant="ghost" size="sm" className="bg-muted/30 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Days Left</p>
                  <p className="text-2xl font-display font-bold">
                    {data.runway?.daysRemaining || '—'}
                  </p>
                </Card>
                <Card variant="ghost" size="sm" className="bg-muted/30 text-center">
                  <p className="text-xs text-muted-foreground mb-1">DBT Ready</p>
                  <div className="flex justify-center">
                    {isDBTReady ? (
                      <CheckCircle2 className="w-6 h-6 text-success" />
                    ) : data.dbtReadiness ? (
                      <XCircle className="w-6 h-6 text-muted-foreground" />
                    ) : (
                      <span className="text-2xl font-display font-bold">—</span>
                    )}
                  </div>
                </Card>
              </div>
            )}

            {/* Risk Radar */}
            <Card variant="elevated">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <AlertTriangle className="w-5 h-5 text-warning" />
                  Risk Radar
                </CardTitle>
                <CardDescription>
                  Early warning flags for your financial health
                </CardDescription>
              </CardHeader>
              <CardContent>
                {data.riskFlags.length > 0 ? (
                  <div className="space-y-3">
                    {data.riskFlags.map((flag, i) => (
                      <RiskFlagCard key={flag.id} flag={flag} index={i} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-3">
                      <CheckCircle2 className="w-6 h-6 text-success" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {hasData 
                        ? "No concerning patterns detected. Keep it up!"
                        : "Upload your transactions to check for risk flags"
                      }
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Two column tools */}
            <div className="grid sm:grid-cols-2 gap-6">
              <RunwayCalculator 
                onCalculate={handleRunwayUpdate}
                runway={data.runway}
              />
              <DBTReadinessCard 
                onUpdate={handleDBTUpdate}
                readiness={data.dbtReadiness}
              />
            </div>
          </div>
        </div>

        {/* Footer tagline */}
        <div className="text-center mt-12 pt-8 border-t border-border">
          <p className="text-sm text-muted-foreground max-w-lg mx-auto">
            Nexis is not a wallet or loan app. It is the financial awareness, safety, 
            and credit-readiness layer on top of UPI for students and gig workers.
          </p>
        </div>
      </main>
    </div>
  );
}
