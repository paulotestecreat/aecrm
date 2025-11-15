export interface Product {
  id: string;
  name: string;
  code: string;
  category: string;
  costPrice: number;
  salePrice: number;
  currentStock: number;
  minStock: number;
  imageUrl?: string;
}