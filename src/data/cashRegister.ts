import { CashRegisterEntry, CashRegisterStatus, CashRegisterSummary } from '@/types/cashRegister';
import { v4 as uuidv4 } from 'uuid';
import { format, parseISO, isSameDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, addMonths, addYears, startOfDay, endOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';

let cashRegisterEntries: CashRegisterEntry[] = [];
let cashRegisterStatus: CashRegisterStatus = {
  isOpen: false,
  currentBalance: 0,
};

const getCurrentDateTime = () => {
  const now = new Date();
  return {
    date: format(now, 'yyyy-MM-dd'),
    time: format(now, 'HH:mm:ss'),
  };
};

const updateStatusAndAddEntry = (
  type: CashRegisterEntry['type'],
  amount: number,
  description: string,
  relatedId?: string,
): CashRegisterEntry => {
  const { date, time } = getCurrentDateTime();
  const newBalance = cashRegisterStatus.currentBalance + amount;
  cashRegisterStatus.currentBalance = newBalance;

  const newEntry: CashRegisterEntry = {
    id: uuidv4(),
    type,
    amount,
    date,
    time,
    description,
    relatedId,
    balanceAfter: newBalance,
  };
  cashRegisterEntries.push(newEntry);
  return newEntry;
};

export const getCashRegisterStatus = (): CashRegisterStatus => {
  return { ...cashRegisterStatus };
};

export const getCashRegisterEntries = (): CashRegisterEntry[] => {
  return [...cashRegisterEntries].sort((a, b) => {
    const dateA = parseISO(`${a.date}T${a.time}`);
    const dateB = parseISO(`${b.date}T${b.time}`);
    return dateA.getTime() - dateB.getTime();
  });
};

export const openCashRegister = (initialAmount: number): CashRegisterEntry | undefined => {
  if (cashRegisterStatus.isOpen) {
    throw new Error('Caixa já está aberto.');
  }
  if (initialAmount < 0) {
    throw new Error('O valor inicial não pode ser negativo.');
  }

  const { date, time } = getCurrentDateTime();
  cashRegisterStatus.currentBalance = initialAmount;
  cashRegisterStatus.isOpen = true;
  cashRegisterStatus.lastOpenedDate = date;

  const newEntry: CashRegisterEntry = {
    id: uuidv4(),
    type: 'open',
    amount: initialAmount,
    date,
    time,
    description: 'Abertura de caixa',
    balanceAfter: initialAmount,
  };
  cashRegisterEntries.push(newEntry);
  return newEntry;
};

export const closeCashRegister = (closingAmount: number): CashRegisterEntry | undefined => {
  if (!cashRegisterStatus.isOpen) {
    throw new Error('Caixa não está aberto para ser fechado.');
  }
  if (closingAmount < 0) {
    throw new Error('O valor de fechamento não pode ser negativo.');
  }

  const { date, time } = getCurrentDateTime();
  const difference = closingAmount - cashRegisterStatus.currentBalance;

  cashRegisterStatus.currentBalance = 0; // Reset balance after closing
  cashRegisterStatus.isOpen = false;
  cashRegisterStatus.lastClosedDate = date;
  cashRegisterStatus.lastOpenedDate = undefined; // Clear last opened date

  const newEntry: CashRegisterEntry = {
    id: uuidv4(),
    type: 'close',
    amount: closingAmount, // Record the actual closing amount
    date,
    time,
    description: `Fechamento de caixa. Diferença: R$ ${difference.toFixed(2)}`,
    balanceAfter: 0, // Balance is 0 after closing
  };
  cashRegisterEntries.push(newEntry);
  return newEntry;
};

export const recordCashMovement = (
  type: 'deposit' | 'withdrawal' | 'sale' | 'expense',
  amount: number,
  description: string,
  relatedId?: string,
): CashRegisterEntry | undefined => {
  if (!cashRegisterStatus.isOpen) {
    throw new Error('Caixa não está aberto para registrar movimentos.');
  }
  if (amount <= 0) {
    throw new Error('O valor do movimento deve ser maior que zero.');
  }

  const actualAmount = type === 'withdrawal' || type === 'expense' ? -amount : amount;
  return updateStatusAndAddEntry(type, actualAmount, description, relatedId);
};

// --- Reporting Functions ---

const getEntriesForPeriod = (startDate: Date, endDate: Date): CashRegisterEntry[] => {
  return cashRegisterEntries.filter(entry => {
    const entryDate = parseISO(entry.date);
    // Ensure we include entries from the start of startDate to the end of endDate
    return entryDate >= startOfDay(startDate) && entryDate <= endOfDay(endDate);
  }).sort((a, b) => {
    const dateA = parseISO(`${a.date}T${a.time}`);
    const dateB = parseISO(`${b.date}T${b.time}`);
    return dateA.getTime() - dateB.getTime();
  });
};

export const getCashRegisterSummaryForDay = (dateString: string): CashRegisterSummary => {
  const targetDate = parseISO(dateString);

  // Determine opening balance for the target day
  const dayEntries = getEntriesForPeriod(targetDate, targetDate);

  let openingBalance = 0;
  let closingBalance = 0;
  let totalDeposits = 0;
  let totalWithdrawals = 0;
  let totalSales = 0;
  let totalExpenses = 0;
  let isClosed = false;

  // Determine opening balance for the target day
  const openEntryForToday = dayEntries.find(entry => entry.type === 'open');
  if (openEntryForToday) {
    openingBalance = openEntryForToday.amount;
  } else {
    // If no explicit 'open' entry for today, find the last known balance before today
    const entriesBeforeToday = cashRegisterEntries.filter(entry => {
      const entryDateTime = parseISO(`${entry.date}T${entry.time}`);
      return entryDateTime < startOfDay(targetDate); // All entries strictly before the start of targetDate
    }).sort((a, b) => {
      const dateA = parseISO(`${a.date}T${a.time}`);
      const dateB = parseISO(`${b.date}T${b.time}`);
      return dateA.getTime() - dateB.getTime();
    });

    if (entriesBeforeToday.length > 0) {
      openingBalance = entriesBeforeToday[entriesBeforeToday.length - 1].balanceAfter;
    } else {
      openingBalance = 0; // No previous entries, so opening balance is 0
    }
  }

  let currentCalculatedBalance = openingBalance;

  dayEntries.forEach(entry => {
    if (entry.type === 'deposit') totalDeposits += entry.amount;
    if (entry.type === 'withdrawal') totalWithdrawals += Math.abs(entry.amount);
    if (entry.type === 'sale') totalSales += entry.amount;
    if (entry.type === 'expense') totalExpenses += Math.abs(entry.amount);

    // Update current calculated balance for all non-open/close movements
    if (entry.type !== 'open' && entry.type !== 'close') {
      currentCalculatedBalance += entry.amount;
    }
    if (entry.type === 'close') {
      closingBalance = entry.amount; // The amount in a 'close' entry is the actual closing amount
      isClosed = true;
    }
  });

  if (!isClosed) {
    closingBalance = currentCalculatedBalance;
  }

  const netChange = (totalDeposits + totalSales) - (totalWithdrawals + totalExpenses);

  return {
    date: dateString,
    openingBalance,
    closingBalance,
    totalDeposits,
    totalWithdrawals,
    totalSales,
    totalExpenses,
    netChange,
    isClosed,
  };
};

export const getCashRegisterReport = (period: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annual', date: Date = new Date()): CashRegisterSummary[] => {
  const reports: CashRegisterSummary[] = [];
  let startDate: Date;
  let endDate: Date;

  switch (period) {
    case 'daily':
      startDate = date;
      endDate = date;
      reports.push(getCashRegisterSummaryForDay(format(startDate, 'yyyy-MM-dd')));
      break;
    case 'weekly':
      startDate = startOfWeek(date, { locale: ptBR });
      endDate = endOfWeek(date, { locale: ptBR });
      for (let d = startDate; d <= endDate; d.setDate(d.getDate() + 1)) {
        reports.push(getCashRegisterSummaryForDay(format(d, 'yyyy-MM-dd')));
      }
      break;
    case 'monthly':
      startDate = startOfMonth(date);
      endDate = endOfMonth(date);
      for (let d = startDate; d <= endDate; d.setDate(d.getDate() + 1)) {
        reports.push(getCashRegisterSummaryForDay(format(d, 'yyyy-MM-dd')));
      }
      break;
    case 'quarterly':
      const currentMonth = date.getMonth();
      let quarterStartMonth;
      if (currentMonth >= 0 && currentMonth <= 2) quarterStartMonth = 0; // Q1: Jan-Mar
      else if (currentMonth >= 3 && currentMonth <= 5) quarterStartMonth = 3; // Q2: Apr-Jun
      else if (currentMonth >= 6 && currentMonth <= 8) quarterStartMonth = 6; // Q3: Jul-Sep
      else quarterStartMonth = 9; // Q4: Oct-Dec

      startDate = startOfMonth(new Date(date.getFullYear(), quarterStartMonth, 1));
      endDate = endOfMonth(addMonths(startDate, 2)); // 3 months total

      for (let d = startDate; d <= endDate; d.setDate(d.getDate() + 1)) {
        reports.push(getCashRegisterSummaryForDay(format(d, 'yyyy-MM-dd')));
      }
      break;
    case 'annual':
      startDate = startOfYear(date);
      endDate = endOfYear(date);
      for (let d = startDate; d <= endDate; d.setDate(d.getDate() + 1)) {
        reports.push(getCashRegisterSummaryForDay(format(d, 'yyyy-MM-dd')));
      }
      break;
  }
  return reports;
};