import { Transaction, Scheme } from '@/types/nexis';

export const MOCK_SCHEMES: Scheme[] = [
  {
    name: 'Post-Matric Scholarship',
    estimatedAmount: 15000,
    description: 'For students from SC/ST/OBC categories pursuing higher education'
  },
  {
    name: 'Central Sector Scholarship',
    estimatedAmount: 12000,
    description: 'Merit-based scholarship for undergraduate students'
  },
  {
    name: 'PM-YASASVI',
    estimatedAmount: 20000,
    description: 'Scholarship for OBC, EBC, and DNT students'
  },
  {
    name: 'National Means-cum-Merit',
    estimatedAmount: 12000,
    description: 'For economically weaker students with merit'
  },
  {
    name: 'INSPIRE Scholarship',
    estimatedAmount: 80000,
    description: 'For students pursuing science courses'
  }
];

export const STATES = [
  'Andhra Pradesh', 'Bihar', 'Delhi', 'Gujarat', 'Karnataka',
  'Kerala', 'Maharashtra', 'Rajasthan', 'Tamil Nadu', 'Uttar Pradesh',
  'West Bengal', 'Other'
];

export const CATEGORIES = ['General', 'OBC', 'SC', 'ST', 'EWS'];

export const COURSES = [
  'Engineering', 'Medical', 'Arts', 'Commerce', 'Science',
  'Law', 'Management', 'Other'
];

export function getEligibleSchemes(category: string, course: string): Scheme[] {
  const schemes: Scheme[] = [];
  
  if (['SC', 'ST', 'OBC'].includes(category)) {
    schemes.push(MOCK_SCHEMES[0]);
  }
  
  if (['OBC', 'EWS'].includes(category)) {
    schemes.push(MOCK_SCHEMES[2]);
  }
  
  if (course === 'Science' || course === 'Engineering' || course === 'Medical') {
    schemes.push(MOCK_SCHEMES[4]);
  }
  
  if (schemes.length === 0) {
    schemes.push(MOCK_SCHEMES[1], MOCK_SCHEMES[3]);
  }
  
  return schemes.slice(0, 3);
}

export function generateMockTransactions(): Transaction[] {
  const categories = ['groceries', 'food', 'transport', 'shopping', 'entertainment', 'utilities', 'transfer', 'emi'];
  const merchants = ['Swiggy', 'Zomato', 'Amazon', 'BigBazaar', 'Netflix', 'Uber', 'PhonePe', 'GPay'];
  
  const transactions: Transaction[] = [];
  const now = new Date();
  
  for (let i = 0; i < 45; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() - Math.floor(Math.random() * 30));
    date.setHours(Math.floor(Math.random() * 24));
    
    const isDebit = Math.random() > 0.2;
    transactions.push({
      date: date.toISOString(),
      amount: isDebit ? Math.floor(Math.random() * 2000) + 50 : Math.floor(Math.random() * 10000) + 5000,
      type: isDebit ? 'debit' : 'credit',
      category: categories[Math.floor(Math.random() * categories.length)],
      merchant: merchants[Math.floor(Math.random() * merchants.length)]
    });
  }
  
  return transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export const SAMPLE_CSV = `date,amount,type,category,merchant
2024-01-15T10:30:00,450,debit,food,Swiggy
2024-01-15T14:20:00,1200,debit,shopping,Amazon
2024-01-14T09:00:00,100,debit,transport,Uber
2024-01-14T23:30:00,350,debit,entertainment,Netflix
2024-01-13T11:00:00,15000,credit,transfer,Salary
2024-01-13T12:00:00,2500,debit,emi,HDFC EMI
2024-01-12T08:30:00,80,debit,groceries,LocalMart
2024-01-12T19:00:00,600,debit,dining,Zomato
2024-01-11T16:00:00,200,debit,utilities,Electricity
2024-01-10T22:45:00,1500,debit,shopping,Myntra
2024-01-10T23:15:00,800,debit,shopping,Flipkart
2024-01-09T10:00:00,150,debit,transport,Metro
2024-01-08T14:30:00,2000,debit,bnpl,Simpl
2024-01-07T09:00:00,500,debit,groceries,BigBazaar
2024-01-06T20:00:00,300,debit,food,Dominos`;
