export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  priceAtSale: number; // Price at the time of sale
}

export interface Sale {
  id: string;
  clientId: string | null; // Changed to allow null for anonymous sales
  clientName: string; // Denormalized for easier display
  date: string; // ISO date string
  items: SaleItem[];
  totalAmount: number;
  paymentMethod: 'Dinheiro' | 'Cartão de Crédito' | 'Cartão de Débito' | 'Pix' | 'Boleto' | 'Outro';
  status: 'Concluída' | 'Pendente' | 'Cancelada';
  notes?: string;
}