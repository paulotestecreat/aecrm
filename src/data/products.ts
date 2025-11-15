import { Product } from '@/types/product';
import { v4 as uuidv4 } from 'uuid';

let products: Product[] = [
  {
    id: uuidv4(),
    name: 'Camiseta Básica',
    code: 'CM001',
    category: 'Vestuário',
    costPrice: 25.00,
    salePrice: 50.00,
    currentStock: 100,
    minStock: 20,
    imageUrl: 'https://via.placeholder.com/150/0000FF/FFFFFF?text=Camiseta',
  },
  {
    id: uuidv4(),
    name: 'Calça Jeans Slim',
    code: 'CJ002',
    category: 'Vestuário',
    costPrice: 80.00,
    salePrice: 150.00,
    currentStock: 50,
    minStock: 10,
    imageUrl: 'https://via.placeholder.com/150/FF0000/FFFFFF?text=Calça',
  },
  {
    id: uuidv4(),
    name: 'Tênis Esportivo',
    code: 'TE003',
    category: 'Calçados',
    costPrice: 120.00,
    salePrice: 220.00,
    currentStock: 15,
    minStock: 5, // This product will be in critical stock
    imageUrl: 'https://via.placeholder.com/150/00FF00/FFFFFF?text=Tênis',
  },
  {
    id: uuidv4(),
    name: 'Boné Aba Reta',
    code: 'BR004',
    category: 'Acessórios',
    costPrice: 30.00,
    salePrice: 60.00,
    currentStock: 70,
    minStock: 15,
    imageUrl: 'https://via.placeholder.com/150/FFFF00/000000?text=Boné',
  },
];

export const getProducts = (): Product[] => {
  return products;
};

export const getProductById = (id: string): Product | undefined => {
  return products.find(product => product.id === id);
};

export const createProduct = (product: Omit<Product, 'id'>): Product => {
  const newProduct = { id: uuidv4(), ...product };
  products.push(newProduct);
  return newProduct;
};

export const updateProduct = (id: string, updatedProduct: Partial<Product>): Product | undefined => {
  const index = products.findIndex(product => product.id === id);
  if (index !== -1) {
    products[index] = { ...products[index], ...updatedProduct };
    return products[index];
  }
  return undefined;
};

export const deleteProduct = (id: string): boolean => {
  const initialLength = products.length;
  products = products.filter(product => product.id !== id);
  return products.length < initialLength;
};

export const updateProductStock = (id: string, quantity: number, type: 'add' | 'subtract'): Product | undefined => {
  const product = getProductById(id);
  if (product) {
    const newStock = type === 'add' ? product.currentStock + quantity : product.currentStock - quantity;
    return updateProduct(id, { currentStock: newStock });
  }
  return undefined;
};