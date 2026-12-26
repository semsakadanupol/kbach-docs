// What the dashboard shows. In an app this comes from an API; here it's the shape it would have.

export type Tone = 'emerald' | 'sky' | 'amber' | 'rose' | 'violet';

export interface Stat {
  label: string;
  value: number;
  /** percent change since last month */
  change: number;
  kind: 'money' | 'count';
  /** the last twelve weeks, for the sparkline */
  series: number[];
}

export interface Month {
  month: string;
  income: number;
  spend: number;
}

export interface Category {
  name: string;
  amount: number;
  tone: Tone;
}

export type Status = 'paid' | 'pending' | 'failed';

export interface Transaction {
  id: number;
  name: string;
  detail: string;
  date: string;
  amount: number;
  status: Status;
  tone: Tone;
}

export const STATS: Stat[] = [
  {
    label: 'Balance',
    value: 48210.55,
    change: 12.4,
    kind: 'money',
    series: [31, 33, 32, 36, 35, 38, 41, 40, 43, 45, 44, 48],
  },
  {
    label: 'Income',
    value: 12840,
    change: 8.1,
    kind: 'money',
    series: [9, 10, 9.5, 11, 10.5, 11, 12, 11.4, 12, 12.6, 12.2, 12.8],
  },
  {
    label: 'Spending',
    value: 6392.8,
    change: -3.2,
    kind: 'money',
    series: [7, 6.8, 7.4, 6.9, 7.1, 6.6, 6.9, 6.4, 6.7, 6.2, 6.5, 6.4],
  },
  {
    label: 'Invoices paid',
    value: 184,
    change: 21.7,
    kind: 'count',
    series: [90, 102, 98, 120, 116, 131, 140, 138, 152, 160, 171, 184],
  },
];

export const MONTHS: Month[] = [
  { month: 'Jan', income: 8200, spend: 6100 },
  { month: 'Feb', income: 9100, spend: 5800 },
  { month: 'Mar', income: 8700, spend: 6900 },
  { month: 'Apr', income: 10400, spend: 6200 },
  { month: 'May', income: 9800, spend: 7100 },
  { month: 'Jun', income: 11200, spend: 6400 },
  { month: 'Jul', income: 10900, spend: 6800 },
  { month: 'Aug', income: 12100, spend: 6300 },
  { month: 'Sep', income: 11600, spend: 7000 },
  { month: 'Oct', income: 12900, spend: 6600 },
  { month: 'Nov', income: 12300, spend: 6900 },
  { month: 'Dec', income: 12840, spend: 6390 },
];

export const CATEGORIES: Category[] = [
  { name: 'Rent and bills', amount: 2400, tone: 'violet' },
  { name: 'Software', amount: 1320, tone: 'sky' },
  { name: 'Travel', amount: 1180, tone: 'amber' },
  { name: 'Food', amount: 860, tone: 'emerald' },
  { name: 'Other', amount: 633, tone: 'rose' },
];

export const TRANSACTIONS: Transaction[] = [
  {
    id: 1,
    name: 'Northwind Studio',
    detail: 'Invoice #1042',
    date: 'Dec 22',
    amount: 4200,
    status: 'paid',
    tone: 'emerald',
  },
  {
    id: 2,
    name: 'Figma',
    detail: 'Software',
    date: 'Dec 21',
    amount: -45,
    status: 'paid',
    tone: 'violet',
  },
  {
    id: 3,
    name: 'TAP Air Portugal',
    detail: 'Travel',
    date: 'Dec 20',
    amount: -386.2,
    status: 'pending',
    tone: 'sky',
  },
  {
    id: 4,
    name: 'Halcyon Labs',
    detail: 'Invoice #1041',
    date: 'Dec 18',
    amount: 2850,
    status: 'pending',
    tone: 'amber',
  },
  {
    id: 5,
    name: 'Mercado Central',
    detail: 'Food',
    date: 'Dec 17',
    amount: -64.9,
    status: 'paid',
    tone: 'emerald',
  },
  {
    id: 6,
    name: 'Pinecone Inc.',
    detail: 'Invoice #1039',
    date: 'Dec 15',
    amount: 1600,
    status: 'failed',
    tone: 'rose',
  },
  {
    id: 7,
    name: 'Vercel',
    detail: 'Software',
    date: 'Dec 14',
    amount: -20,
    status: 'paid',
    tone: 'sky',
  },
];
