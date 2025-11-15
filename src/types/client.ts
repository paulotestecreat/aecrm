export interface Client {
  id: string;
  name: string;
  whatsapp: string;
  instagram?: string;
  notes?: string;
  purchaseHistory: string[]; // IDs of sales, will be populated later
}