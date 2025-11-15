import { Quote, QuoteItem } from '@/types/quote';
import { getProductById } from '@/data/products';
import { getClientById } from '@/data/clients';
import { createSale } from '@/data/sales'; // To convert quote to sale
// import { v4 as uuidv4 } from 'uuid'; // Removido o import de uuidv4

let nextQuoteId = 202501; // Inicializa o contador de IDs de orçamento

let quotes: Quote[] = [
  {
    id: (nextQuoteId++).toString(), // Usa o novo ID sequencial
    clientId: 'some-client-id-1', // Placeholder, replace with actual client ID if available
    clientName: 'Ana Silva',
    date: new Date().toISOString().split('T')[0], // Today's date
    items: [
      { productId: 'some-product-id-1', productName: 'Camiseta Básica', quantity: 2, priceAtQuote: 50.00 },
      { productId: 'some-product-id-3', productName: 'Tênis Esportivo', quantity: 1, priceAtQuote: 220.00 },
    ],
    totalAmount: 320.00,
    status: 'Pendente',
    notes: 'Orçamento para cliente Ana Silva, aguardando aprovação.',
  },
  {
    id: (nextQuoteId++).toString(), // Usa o novo ID sequencial
    clientId: 'some-client-id-2', // Placeholder
    clientName: 'Bruno Costa',
    date: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString().split('T')[0], // 5 days ago
    items: [
      { productId: 'some-product-id-2', productName: 'Calça Jeans Slim', quantity: 1, priceAtQuote: 150.00 },
    ],
    totalAmount: 150.00,
    status: 'Aprovado',
    notes: 'Orçamento aprovado, aguardando conversão para venda.',
  },
];

export const getQuotes = (): Quote[] => {
  return quotes;
};

export const getQuoteById = (id: string): Quote | undefined => {
  return quotes.find(quote => quote.id === id);
};

export const createQuote = (quoteData: Omit<Quote, 'id'>): Quote => {
  const newQuote = { id: (nextQuoteId++).toString(), ...quoteData };
  quotes.push(newQuote);
  return newQuote;
};

export const updateQuote = (id: string, updatedQuote: Partial<Quote>): Quote | undefined => {
  const index = quotes.findIndex(quote => quote.id === id);
  if (index !== -1) {
    quotes[index] = { ...quotes[index], ...updatedQuote };
    return quotes[index];
  }
  return undefined;
};

export const deleteQuote = (id: string): boolean => {
  const initialLength = quotes.length;
  quotes = quotes.filter(quote => quote.id !== id);
  return quotes.length < initialLength;
};

export const convertQuoteToSale = (quoteId: string, paymentMethod: string): boolean => {
  const quote = getQuoteById(quoteId);
  if (!quote || quote.status === 'Convertido em Venda' || quote.status === 'Cancelado') {
    return false;
  }

  const client = getClientById(quote.clientId);
  if (!client) {
    console.error('Client not found for quote conversion:', quote.clientId);
    return false;
  }

  try {
    createSale({
      clientId: quote.clientId,
      clientName: client.name,
      date: new Date().toISOString().split('T')[0], // Sale date is today
      items: quote.items.map(item => ({
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        priceAtSale: item.priceAtQuote, // Use price from quote
      })),
      totalAmount: quote.totalAmount,
      paymentMethod: paymentMethod as any, // Cast to valid payment method
      status: 'Concluída', // New sale is concluded
      notes: `Convertido do orçamento #${quote.id.substring(0, 8)}`,
    });

    // Update quote status
    updateQuote(quoteId, { status: 'Convertido em Venda' });
    return true;
  } catch (error) {
    console.error('Error converting quote to sale:', error);
    return false;
  }
};

export const getPendingQuotesCount = (): number => {
  return quotes.filter(quote => quote.status === 'Pendente' || quote.status === 'Aprovado').length;
};