import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { GraduationCap, AlertCircle, CheckCircle2, IndianRupee } from 'lucide-react';
import { DBTReadiness, Scheme } from '@/types/nexis';
import { STATES, CATEGORIES, COURSES, getEligibleSchemes } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

interface DBTReadinessCardProps {
  onUpdate: (readiness: DBTReadiness) => void;
  readiness: DBTReadiness | null;
}

export function DBTReadinessCard({ onUpdate, readiness }: DBTReadinessCardProps) {
  const [isStudent, setIsStudent] = useState(readiness?.isStudent ?? true);
  const [category, setCategory] = useState(readiness?.category || '');
  const [state, setState] = useState(readiness?.state || '');
  const [course, setCourse] = useState(readiness?.course || '');
  const [aadhaarLinked, setAadhaarLinked] = useState(readiness?.aadhaarLinked ?? false);
  const [dbtEnabled, setDbtEnabled] = useState(readiness?.dbtEnabled ?? false);
  const [kycCompleted, setKycCompleted] = useState(readiness?.kycCompleted ?? false);
  const [eligibleSchemes, setEligibleSchemes] = useState<Scheme[]>(readiness?.eligibleSchemes || []);
  const [showResults, setShowResults] = useState(!!readiness);

  const handleCheck = () => {
    if (category && state && course) {
      const schemes = getEligibleSchemes(category, course);
      setEligibleSchemes(schemes);
      setShowResults(true);
      
      onUpdate({
        isStudent,
        category,
        state,
        course,
        aadhaarLinked,
        dbtEnabled,
        kycCompleted,
        eligibleSchemes: schemes
      });
    }
  };

  const totalUnclaimed = eligibleSchemes.reduce((sum, s) => sum + s.estimatedAmount, 0);
  const isReady = aadhaarLinked && dbtEnabled && kycCompleted;

  return (
    <Card variant="elevated">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <GraduationCap className="w-5 h-5 text-primary" />
          DBT & Scholarship Readiness
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!showResults ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(c => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">State</Label>
                <Select value={state} onValueChange={setState}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {STATES.map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Course</Label>
              <Select value={course} onValueChange={setCourse}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your course" />
                </SelectTrigger>
                <SelectContent>
                  {COURSES.map(c => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <Button 
              className="w-full" 
              onClick={handleCheck}
              disabled={!category || !state || !course}
            >
              Check Eligibility
            </Button>
          </>
        ) : (
          <>
            {/* Warning banner */}
            <div className="flex items-start gap-3 p-3 rounded-lg bg-warning/10 border border-warning/20">
              <AlertCircle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
              <p className="text-sm text-warning-foreground">
                Aadhaar-seeded, DBT-enabled bank account required for all benefits
              </p>
            </div>
            
            {/* Eligible schemes */}
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Likely Eligible Schemes</p>
              {eligibleSchemes.map((scheme, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <p className="text-sm font-medium">{scheme.name}</p>
                    <p className="text-xs text-muted-foreground">{scheme.description}</p>
                  </div>
                  <p className="text-sm font-semibold text-primary">
                    ₹{scheme.estimatedAmount.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
            
            {/* Checklist */}
            <div className="space-y-3 pt-2">
              <p className="text-sm font-medium text-muted-foreground">Readiness Checklist</p>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="aadhaar" className="text-sm cursor-pointer">Aadhaar linked?</Label>
                <Checkbox 
                  id="aadhaar" 
                  checked={aadhaarLinked} 
                  onCheckedChange={(c) => {
                    setAadhaarLinked(!!c);
                    onUpdate({ ...readiness!, aadhaarLinked: !!c });
                  }} 
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="dbt" className="text-sm cursor-pointer">DBT enabled?</Label>
                <Checkbox 
                  id="dbt" 
                  checked={dbtEnabled} 
                  onCheckedChange={(c) => {
                    setDbtEnabled(!!c);
                    onUpdate({ ...readiness!, dbtEnabled: !!c });
                  }} 
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="kyc" className="text-sm cursor-pointer">KYC completed?</Label>
                <Checkbox 
                  id="kyc" 
                  checked={kycCompleted} 
                  onCheckedChange={(c) => {
                    setKycCompleted(!!c);
                    onUpdate({ ...readiness!, kycCompleted: !!c });
                  }} 
                />
              </div>
            </div>
            
            {/* Status */}
            <div className={cn(
              "flex items-center gap-2 p-3 rounded-lg",
              isReady ? "bg-success/10" : "bg-muted"
            )}>
              {isReady ? (
                <CheckCircle2 className="w-5 h-5 text-success" />
              ) : (
                <IndianRupee className="w-5 h-5 text-muted-foreground" />
              )}
              <p className={cn("text-sm", isReady ? "text-success" : "text-muted-foreground")}>
                {isReady 
                  ? `Ready to claim up to ₹${totalUnclaimed.toLocaleString()}`
                  : `Complete checklist to claim ₹${totalUnclaimed.toLocaleString()}`
                }
              </p>
            </div>
            
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setShowResults(false)}
              className="w-full"
            >
              Check Again
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
