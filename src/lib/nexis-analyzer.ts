import { Transaction, BehaviourScore, RiskFlag, SpendSplit } from '@/types/nexis';

const CATEGORY_MAPPING: Record<string, keyof SpendSplit> = {
  groceries: 'needs',
  utilities: 'needs',
  rent: 'needs',
  transport: 'needs',
  medical: 'needs',
  education: 'needs',
  food: 'wants',
  entertainment: 'wants',
  shopping: 'wants',
  dining: 'wants',
  subscription: 'wants',
  transfer: 'transfers',
  upi: 'transfers',
  emi: 'emis',
  loan: 'emis',
  bnpl: 'emis',
};

function categorizeTransaction(category: string): keyof SpendSplit {
  const normalized = category.toLowerCase().trim();
  return CATEGORY_MAPPING[normalized] || 'wants';
}

function calculateSpendSplit(transactions: Transaction[]): SpendSplit {
  const debits = transactions.filter(t => t.type === 'debit');
  const total = debits.reduce((sum, t) => sum + t.amount, 0);
  
  const split: SpendSplit = { needs: 0, wants: 0, transfers: 0, emis: 0 };
  
  debits.forEach(t => {
    const cat = categorizeTransaction(t.category);
    split[cat] += t.amount;
  });
  
  // Convert to percentages
  if (total > 0) {
    split.needs = Math.round((split.needs / total) * 100);
    split.wants = Math.round((split.wants / total) * 100);
    split.transfers = Math.round((split.transfers / total) * 100);
    split.emis = Math.round((split.emis / total) * 100);
  }
  
  return split;
}

function calculateRegularityScore(transactions: Transaction[]): number {
  // Check if spending is spread evenly across days
  const dailySpends = new Map<string, number>();
  transactions.filter(t => t.type === 'debit').forEach(t => {
    const day = t.date.split('T')[0];
    dailySpends.set(day, (dailySpends.get(day) || 0) + t.amount);
  });
  
  const values = Array.from(dailySpends.values());
  if (values.length < 2) return 50;
  
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
  const cv = Math.sqrt(variance) / mean; // Coefficient of variation
  
  // Lower CV = more regular spending = higher score
  return Math.max(0, Math.min(100, 100 - cv * 30));
}

function detectOverspendDays(transactions: Transaction[]): number {
  const dailySpends = new Map<string, number>();
  transactions.filter(t => t.type === 'debit').forEach(t => {
    const day = t.date.split('T')[0];
    dailySpends.set(day, (dailySpends.get(day) || 0) + t.amount);
  });
  
  const values = Array.from(dailySpends.values());
  if (values.length === 0) return 0;
  
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const overspendDays = values.filter(v => v > mean * 2).length;
  
  return overspendDays;
}

function detectImpulseBursts(transactions: Transaction[]): number {
  // Check for multiple small transactions in quick succession
  const sortedDebits = transactions
    .filter(t => t.type === 'debit')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  let burstCount = 0;
  for (let i = 0; i < sortedDebits.length - 2; i++) {
    const t1 = new Date(sortedDebits[i].date).getTime();
    const t2 = new Date(sortedDebits[i + 1].date).getTime();
    const t3 = new Date(sortedDebits[i + 2].date).getTime();
    
    // 3 transactions within 2 hours
    if (t3 - t1 < 2 * 60 * 60 * 1000) {
      burstCount++;
    }
  }
  
  return burstCount;
}

function generateExplanation(score: number, spendSplit: SpendSplit, overspendDays: number): string[] {
  const explanations: string[] = [];
  
  if (score >= 80) {
    explanations.push("Your spending patterns show excellent financial discipline.");
  } else if (score >= 60) {
    explanations.push("You're managing your money reasonably well with room for improvement.");
  } else if (score >= 40) {
    explanations.push("Your spending patterns suggest some areas need attention.");
  } else {
    explanations.push("Your current spending habits may be affecting your financial health.");
  }
  
  if (spendSplit.needs >= 50) {
    explanations.push(`${spendSplit.needs}% of your spending goes to essentials, which is a healthy priority.`);
  } else if (spendSplit.wants >= 40) {
    explanations.push(`${spendSplit.wants}% of your spending is on wants — consider balancing this with savings.`);
  }
  
  if (overspendDays > 3) {
    explanations.push(`You had ${overspendDays} days where spending was unusually high.`);
  } else {
    explanations.push("Your daily spending remains fairly consistent throughout the month.");
  }
  
  return explanations.slice(0, 3);
}

export function analyzeBehaviour(transactions: Transaction[]): BehaviourScore {
  if (transactions.length === 0) {
    return {
      score: 0,
      explanation: ["No transactions to analyze. Please upload your UPI data."],
      spendSplit: { needs: 0, wants: 0, transfers: 0, emis: 0 }
    };
  }
  
  const spendSplit = calculateSpendSplit(transactions);
  const regularityScore = calculateRegularityScore(transactions);
  const overspendDays = detectOverspendDays(transactions);
  const impulseBursts = detectImpulseBursts(transactions);
  
  // Calculate final score
  let score = regularityScore;
  
  // Penalize for overspend days
  score -= overspendDays * 5;
  
  // Penalize for impulse bursts
  score -= impulseBursts * 3;
  
  // Bonus for high needs ratio
  if (spendSplit.needs >= 50) score += 10;
  
  // Penalty for high EMI ratio
  if (spendSplit.emis > 30) score -= 15;
  
  score = Math.max(0, Math.min(100, Math.round(score)));
  
  return {
    score,
    explanation: generateExplanation(score, spendSplit, overspendDays),
    spendSplit
  };
}

export function detectRiskFlags(transactions: Transaction[]): RiskFlag[] {
  const flags: RiskFlag[] = [];
  
  // Check for low balance pattern (many small transactions)
  const smallDebits = transactions.filter(t => t.type === 'debit' && t.amount < 100);
  if (smallDebits.length > transactions.length * 0.4) {
    flags.push({
      id: 'low-balance',
      title: 'Frequent Low-Balance Pattern',
      description: 'Many small transactions suggest you might be stretching funds thin.',
      severity: 'medium',
      prediction: 'If this pattern continues for 3 months, future credit access may be affected.'
    });
  }
  
  // Check for BNPL/EMI clustering
  const emiTransactions = transactions.filter(t => 
    t.category.toLowerCase().includes('emi') || 
    t.category.toLowerCase().includes('bnpl') ||
    t.category.toLowerCase().includes('loan')
  );
  if (emiTransactions.length > 3) {
    flags.push({
      id: 'bnpl-cluster',
      title: 'BNPL / EMI Clustering',
      description: 'Multiple buy-now-pay-later or EMI commitments detected.',
      severity: 'high',
      prediction: 'If this pattern continues for 3 months, debt burden may become difficult to manage.'
    });
  }
  
  // Check for late-night impulse spending (after 10 PM)
  const lateNightSpends = transactions.filter(t => {
    if (t.type !== 'debit') return false;
    const hour = new Date(t.date).getHours();
    return hour >= 22 || hour < 5;
  });
  if (lateNightSpends.length > 5) {
    flags.push({
      id: 'late-night',
      title: 'Late-Night Impulse Spending',
      description: `${lateNightSpends.length} transactions made between 10 PM and 5 AM.`,
      severity: 'low',
      prediction: 'Late-night purchases are often impulsive. Consider a 24-hour waiting rule.'
    });
  }
  
  // Return max 3 flags
  return flags.slice(0, 3);
}

export function parseCSV(csvText: string): Transaction[] {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) return [];
  
  const headers = lines[0].toLowerCase().split(',').map(h => h.trim());
  const dateIdx = headers.findIndex(h => h.includes('date'));
  const amountIdx = headers.findIndex(h => h.includes('amount'));
  const typeIdx = headers.findIndex(h => h.includes('type'));
  const categoryIdx = headers.findIndex(h => h.includes('category'));
  const merchantIdx = headers.findIndex(h => h.includes('merchant'));
  
  if (dateIdx === -1 || amountIdx === -1) return [];
  
  return lines.slice(1).map(line => {
    const values = line.split(',').map(v => v.trim());
    return {
      date: values[dateIdx] || new Date().toISOString(),
      amount: Math.abs(parseFloat(values[amountIdx]) || 0),
      type: (values[typeIdx]?.toLowerCase() === 'credit' ? 'credit' : 'debit') as 'debit' | 'credit',
      category: values[categoryIdx] || 'other',
      merchant: values[merchantIdx] || 'Unknown'
    };
  }).filter(t => t.amount > 0);
}
