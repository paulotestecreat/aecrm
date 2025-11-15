import { Transaction } from '@/types/transaction';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';

let nextTransactionId = 1001; // Initialize sequential ID counter

let transactions: Transaction[] = [
  {
    id: (nextTransactionId++).toString(),
    description: 'Venda de Produtos - Pedido #202511',
    amount: 200.00,
    type: 'revenue',
    date: format(new Date(), 'yyyy-MM-dd'),
    category: 'Vendas',
    notes: 'Venda para Ana Silva.',
  },
  {
    id: (nextTransactionId++).toString(),
    description: 'Pagamento de Aluguel',
    amount: 1200.00,
    type: 'expense',
    date: format(new Date(new Date().setDate(new Date().getDate() - 7)), 'yyyy-MM-dd'),
    category: 'Despesas Fixas',
    notes: 'Aluguel do mês de Outubro.',
  },
  {
    id: (nextTransactionId++).toString(),
    description: 'Compra de Material de Escritório',
    amount: 85.50,
    type: 'expense',
    date: format(new Date(new Date().setDate(new Date().getDate() - 3)), 'yyyy-MM-dd'),
    category: 'Material de Escritório',
    notes: 'Canetas, papel e cartuchos.',
  },
  {
    id: (nextTransactionId++).toString(),
    description: 'Serviços de Consultoria',
    amount: 500.00,
    type: 'revenue',
    date: format(new Date(new Date().setDate(new Date().getDate() - 10)), 'yyyy-MM-dd'),
    category: 'Serviços',
    notes: 'Consultoria de marketing digital.',
  },
];

export const getTransactions = (): Transaction[] => {
  return transactions;
};

export const getTransactionById = (id: string): Transaction | undefined => {
  return transactions.find(transaction => transaction.id === id);
};

export const createTransaction = (transactionData: Omit<Transaction, 'id'>): Transaction => {
  const newTransaction = { id: (nextTransactionId++).toString(), ...transactionData };
  transactions.push(newTransaction);
  return newTransaction;
};

export const updateTransaction = (id: string, updatedTransaction: Partial<Transaction>): Transaction | undefined => {
  const index = transactions.findIndex(transaction => transaction.id === id);
  if (index !== -1) {
    transactions[index] = { ...transactions[index], ...updatedTransaction };
    return transactions[index];
  }
  return undefined;
};

export const deleteTransaction = (id: string): boolean => {
  const initialLength = transactions.length;
  transactions = transactions.filter(transaction => transaction.id !== id);
  return transactions.length < initialLength;
};