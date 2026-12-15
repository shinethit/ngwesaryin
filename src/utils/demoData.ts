import type { BudgetConfig, Debt, Transaction, Wallet } from '../types';

// [Flow-inspired] Demo data: sample records for guest / empty accounts
// to explore the app. Every id is prefixed `demo_` so clearing is a
// pure filter and real records are never touched.
export const DEMO_PREFIX = 'demo_';
export const isDemoId = (id: string): boolean => id.startsWith(DEMO_PREFIX);

function dayOffset(now: Date, daysAgo: number): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export interface DemoData {
  wallets: Wallet[];
  transactions: Transaction[];
  budgets: BudgetConfig[];
  debts: Debt[];
}

export function buildDemoData(now: Date = new Date()): DemoData {
  const wallets: Wallet[] = [
    {
      id: 'demo_cash',
      name: 'နမူနာ ငွေသား',
      nameEn: 'Demo Cash',
      balance: 0,
      initialBalance: 0,
      color: '#0F766E',
      icon: 'Banknote',
      currency: 'MMK',
      includeInTotals: true,
    },
    {
      id: 'demo_kpay',
      name: 'နမူနာ KBZPay',
      nameEn: 'Demo KBZPay',
      balance: 0,
      initialBalance: 0,
      color: '#2563EB',
      icon: 'Smartphone',
      currency: 'MMK',
      includeInTotals: true,
    },
  ];

  const rows: Array<[number, 'income' | 'expense', number, string, string, string]> = [
    // daysAgo, type, amount, category, walletId, note
    [12, 'income', 800000, 'cat_salary', 'demo_kpay', 'နမူနာ လစာ'],
    [11, 'expense', 150000, 'cat_utilities', 'demo_kpay', 'နမူနာ အိမ်လခ/မီတာ'],
    [10, 'expense', 45000, 'cat_food', 'demo_cash', 'နမူနာ ဈေးဝယ်'],
    [9, 'expense', 12000, 'cat_transport', 'demo_cash', 'နမူနာ ကားခ'],
    [8, 'expense', 28000, 'cat_food', 'demo_cash', 'နမူနာ စားသောက်ဆိုင်'],
    [7, 'income', 120000, 'cat_freelance', 'demo_kpay', 'နမူနာ အပိုဝင်'],
    [6, 'expense', 35000, 'cat_shopping', 'demo_kpay', 'နမူနာ အဝတ်အစား'],
    [5, 'expense', 9000, 'cat_food', 'demo_cash', 'နမူနာ လက်ဖက်ရည်'],
    [5, 'expense', 20000, 'cat_health', 'demo_cash', 'နမူနာ ဆေး'],
    [4, 'expense', 15000, 'cat_transport', 'demo_cash', 'နမူနာ ဆီဖိုး'],
    [3, 'expense', 52000, 'cat_food', 'demo_kpay', 'နမူနာ ဈေးဝယ်'],
    [3, 'expense', 10000, 'cat_charity', 'demo_cash', 'နမူနာ အလှူ'],
    [2, 'expense', 18000, 'cat_entertainment', 'demo_kpay', 'နမူနာ ရုပ်ရှင်'],
    [2, 'expense', 7500, 'cat_food', 'demo_cash', 'နမူနာ မုန့်'],
    [1, 'expense', 11000, 'cat_transport', 'demo_cash', 'နမူနာ ကားခ'],
    [1, 'expense', 23000, 'cat_food', 'demo_cash', 'နမူနာ ညစာ'],
    [0, 'expense', 6000, 'cat_food', 'demo_cash', 'နမူနာ မနက်စာ'],
    [0, 'income', 50000, 'cat_bonus', 'demo_kpay', 'နမူနာ ဆုကြေး'],
  ];

  const transactions: Transaction[] = rows.map(([daysAgo, type, amount, category, walletId, note], i) => ({
    id: `demo_tx_${i + 1}`,
    type,
    amount,
    category,
    walletId,
    date: dayOffset(now, daysAgo),
    note,
    createdAt: now.getTime() - daysAgo * 86400000,
  }));

  // Wallet balances mirror the demo transactions so Home totals agree.
  for (const w of wallets) {
    w.balance = transactions
      .filter((t) => t.walletId === w.id)
      .reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0);
  }

  const budgets: BudgetConfig[] = [
    {
      id: 'demo_budget_food',
      categoryId: 'cat_food',
      calcType: 'fixed',
      value: 200000,
      walletId: 'all',
    },
  ];

  const debts: Debt[] = [
    {
      id: 'demo_debt_1',
      type: 'receivable',
      personName: 'နမူနာ မိတ်ဆွေ',
      totalAmount: 100000,
      paidAmount: 40000,
      startDate: dayOffset(now, 6),
      dueDate: dayOffset(now, -7),
      walletId: 'demo_cash',
      currency: 'MMK',
      note: 'နမူနာ အကြွေး',
      repayments: [],
      status: 'active',
      createdAt: now.getTime() - 6 * 86400000,
    },
  ];

  return { wallets, transactions, budgets, debts };
}

export function stripDemo<T extends { id: string }>(items: T[]): T[] {
  return items.filter((i) => !isDemoId(i.id));
}
