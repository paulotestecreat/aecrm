import { Category } from '@/types/category';
import { v4 as uuidv4 } from 'uuid';

let categories: Category[] = [
  { id: uuidv4(), name: 'Vestuário' },
  { id: uuidv4(), name: 'Calçados' },
  { id: uuidv4(), name: 'Acessórios' },
  { id: uuidv4(), name: 'Eletrônicos' },
  { id: uuidv4(), name: 'Alimentos' },
  { id: uuidv4(), name: 'Outros' },
];

export const getCategories = (): Category[] => {
  return categories;
};

export const getCategoryById = (id: string): Category | undefined => {
  return categories.find(category => category.id === id);
};

export const createCategory = (name: string): Category => {
  const newCategory = { id: uuidv4(), name };
  categories.push(newCategory);
  return newCategory;
};

export const updateCategory = (id: string, newName: string): Category | undefined => {
  const index = categories.findIndex(category => category.id === id);
  if (index !== -1) {
    categories[index] = { ...categories[index], name: newName };
    return categories[index];
  }
  return undefined;
};

export const deleteCategory = (id: string): boolean => {
  const initialLength = categories.length;
  categories = categories.filter(category => category.id !== id);
  return categories.length < initialLength;
};