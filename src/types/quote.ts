export interface QuoteItem {
  productId: string;
  productName: string;
  quantity: number;
  priceAtQuote: number; // Price at the time of quote
}

export interface Quote {
  id: string;
  clientId: string;
  clientName: string; // Denormalized for easier display
  date: string; // ISO date string
  items: QuoteItem[];
  totalAmount: number;
  status: 'Pendente' | 'Aprovado' | 'Rejeitado' | 'Convertido em Venda' | 'Cancelado';
  notes?: string;
}