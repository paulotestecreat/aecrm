export interface CashRegisterEntry {
  id: string;
  type: 'open' | 'close' | 'deposit' | 'withdrawal' | 'sale' | 'expense';
  amount: number;
  date: string; // ISO date string (yyyy-MM-dd)
  time: string; // HH:mm:ss
  description: string;
  relatedId?: string; // e.g., sale ID, transaction ID
  balanceAfter: number;
}

export interface CashRegisterStatus {
  isOpen: boolean;
  currentBalance: number;
  lastOpenedDate?: string; // ISO date string
  lastClosedDate?: string; // ISO date string
}

export interface CashRegisterSummary {
  date: string;
  openingBalance: number;
  closingBalance: number;
  totalDeposits: number;
  totalWithdrawals: number;
  totalSales: number;
  totalExpenses: number;
  netChange: number;
  isClosed: boolean;
}