export interface Transaction {
  date: string;
  amount: number;
  type: 'debit' | 'credit';
  category: string;
  merchant: string;
}

export interface SpendSplit {
  needs: number;
  wants: number;
  transfers: number;
  emis: number;
}

export interface BehaviourScore {
  score: number;
  explanation: string[];
  spendSplit: SpendSplit;
}

export interface RiskFlag {
  id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  prediction: string;
}

export interface FinancialRunway {
  dailyBurnRate: number;
  daysRemaining: number;
  emergencyBuffer: number;
  monthlyIncome: number;
}

export interface DBTReadiness {
  isStudent: boolean;
  category: string;
  state: string;
  course: string;
  aadhaarLinked: boolean;
  dbtEnabled: boolean;
  kycCompleted: boolean;
  eligibleSchemes: Scheme[];
}

export interface Scheme {
  name: string;
  estimatedAmount: number;
  description: string;
}

export interface NexisData {
  transactions: Transaction[];
  behaviourScore: BehaviourScore | null;
  riskFlags: RiskFlag[];
  runway: FinancialRunway | null;
  dbtReadiness: DBTReadiness | null;
}
