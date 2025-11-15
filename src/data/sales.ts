import { Sale, SaleItem } from '@/types/sale';
import { getProductById, updateProductStock } from '@/data/products';
import { addPurchaseToClientHistory, getClientById } from '@/data/clients';
// import { v4 as uuidv4 } from 'uuid'; // Removido o import de uuidv4

let nextSaleId = 202511; // Inicializa o contador de IDs de venda

let sales: Sale[] = [
  {
    id: (nextSaleId++).toString(), // Usa o novo ID sequencial
    clientId: 'some-client-id-1', // Placeholder, replace with actual client ID if available
    clientName: 'Ana Silva',
    date: new Date().toISOString().split('T')[0], // Today's date
    items: [
      { productId: 'some-product-id-1', productName: 'Camiseta Básica', quantity: 1, priceAtSale: 50.00 },
      { productId: 'some-product-id-2', productName: 'Calça Jeans Slim', quantity: 1, priceAtSale: 150.00 },
    ],
    totalAmount: 200.00,
    paymentMethod: 'Cartão de Crédito',
    status: 'Concluída',
    notes: 'Venda inicial para cliente Ana Silva.',
  },
];

export const getSales = (): Sale[] => {
  return sales;
};

export const getSaleById = (id: string): Sale | undefined => {
  return sales.find(sale => sale.id === id);
};

export const createSale = (saleData: Omit<Sale, 'id'>): Sale => {
  const newSale = { id: (nextSaleId++).toString(), ...saleData }; // Gera o novo ID sequencial
  sales.push(newSale);

  // Update product stock
  newSale.items.forEach(item => {
    updateProductStock(item.productId, item.quantity, 'subtract');
  });

  // Add sale to client's purchase history only if clientId is provided
  if (newSale.clientId) {
    addPurchaseToClientHistory(newSale.clientId, newSale.id);
  }

  return newSale;
};

export const updateSale = (id: string, updatedSale: Partial<Sale>): Sale | undefined => {
  const index = sales.findIndex(sale => sale.id === id);
  if (index !== -1) {
    // For simplicity, this update does not handle stock changes or client history changes.
    // A full implementation would require careful logic to revert/re-apply stock and history.
    sales[index] = { ...sales[index], ...updatedSale };
    return sales[index];
  }
  return undefined;
};

export const deleteSale = (id: string): boolean => {
  const initialLength = sales.length;
  const saleToDelete = sales.find(sale => sale.id === id);

  if (saleToDelete) {
    // Revert product stock (if sale was 'Concluída')
    if (saleToDelete.status === 'Concluída') {
      saleToDelete.items.forEach(item => {
        updateProductStock(item.productId, item.quantity, 'add');
      });
    }
    // Note: Removing from client history would be more complex,
    // as it would require iterating through all clients.
    // For this in-memory example, we'll skip reverting client history.
  }

  sales = sales.filter(sale => sale.id !== id);
  return sales.length < initialLength;
};

export const getDailySales = (date: string): Sale[] => {
  return sales.filter(sale => sale.date === date && sale.status === 'Concluída');
};