export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'revenue' | 'expense'; // 'Receita' ou 'Despesa'
  date: string; // ISO date string (yyyy-MM-dd)
  category: string; // e.g., 'Vendas', 'Salário', 'Aluguel', 'Material'
  notes?: string;
}