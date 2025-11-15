"use client";

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Product } from '@/types/product';
import { getProducts, deleteProduct, updateProductStock } from '@/data/products';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, Edit, Trash2, AlertCircle, ArrowUp, ArrowDown } from 'lucide-react';
import { showSuccess, showError } from '@/utils/toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { getCategories } from '@/data/categories'; // Import getCategories
import { Category } from '@/types/category'; // Import Category type

const ProductsPage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [stockUpdateProductId, setStockUpdateProductId] = useState<string | null>(null);
  const [stockUpdateQuantity, setStockUpdateQuantity] = useState<number>(1);
  const [isStockUpdateDialogOpen, setIsStockUpdateDialogOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]); // State for categories

  useEffect(() => {
    loadProducts();
    setCategories(getCategories()); // Load categories
  }, []);

  useEffect(() => {
    applyFilters();
  }, [products, searchTerm, filterCategory]);

  const loadProducts = () => {
    setProducts(getProducts());
  };

  const applyFilters = () => {
    let tempProducts = products;

    if (searchTerm) {
      tempProducts = tempProducts.filter(
        (product) =>
          product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterCategory) {
      tempProducts = tempProducts.filter((product) => product.category === filterCategory);
    }

    setFilteredProducts(tempProducts);
  };

  const handleDelete = (id: string) => {
    if (deleteProduct(id)) {
      showSuccess('Produto deletado com sucesso!');
      loadProducts();
    } else {
      showError('Erro ao deletar produto.');
    }
  };

  const handleStockUpdate = (productId: string, type: 'add' | 'subtract') => {
    if (stockUpdateQuantity <= 0) {
      showError('A quantidade deve ser maior que zero.');
      return;
    }
    const updated = updateProductStock(productId, stockUpdateQuantity, type);
    if (updated) {
      showSuccess('Estoque atualizado com sucesso!');
      loadProducts();
      setIsStockUpdateDialogOpen(false);
      setStockUpdateQuantity(1);
      setStockUpdateProductId(null);
    } else {
      showError('Erro ao atualizar estoque.');
    }
  };

  const openStockUpdateDialog = (productId: string) => {
    setStockUpdateProductId(productId);
    setIsStockUpdateDialogOpen(true);
  };

  const lowStockProducts = products.filter(p => p.currentStock <= p.minStock);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Produtos e Estoque</h1>
        <Link to="/dashboard/products/new">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" /> Cadastrar Produto
          </Button>
        </Link>
      </div>

      {lowStockProducts.length > 0 && (
        <Card className="border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
          <CardHeader className="flex flex-row items-center space-x-2 p-4">
            <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
            <CardTitle className="text-lg text-yellow-700 dark:text-yellow-300">Alerta de Estoque Baixo</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <ul className="list-disc pl-5 text-yellow-800 dark:text-yellow-200">
              {lowStockProducts.map(p => (
                <li key={p.id}>
                  {p.name} (Código: {p.code}) - Estoque atual: {p.currentStock} (Mínimo: {p.minStock})
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Lista de Produtos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <Input
              placeholder="Buscar por nome, código ou categoria..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="p-2 border rounded-md bg-background text-foreground"
            >
              <option value="">Todas as Categorias</option>
              {categories.map((category) => (
                <option key={category.id} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Código</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead className="text-right">Preço Custo</TableHead>
                  <TableHead className="text-right">Preço Venda</TableHead>
                  <TableHead className="text-right">Estoque Atual</TableHead>
                  <TableHead className="text-right">Estoque Mínimo</TableHead>
                  <TableHead className="text-center">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-4">
                      Nenhum produto encontrado.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredProducts.map((product) => (
                    <TableRow key={product.id} className={product.currentStock <= product.minStock ? 'bg-yellow-100 dark:bg-yellow-900' : ''}>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell>{product.code}</TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell className="text-right">R$ {product.costPrice.toFixed(2)}</TableCell>
                      <TableCell className="text-right">R$ {product.salePrice.toFixed(2)}</TableCell>
                      <TableCell className="text-right">{product.currentStock}</TableCell>
                      <TableCell className="text-right">{product.minStock}</TableCell>
                      <TableCell className="flex justify-center space-x-2">
                        <Button variant="outline" size="icon" onClick={() => openStockUpdateDialog(product.id)} title="Atualizar Estoque">
                          <ArrowUp className="h-4 w-4" />
                        </Button>
                        <Link to={`/dashboard/products/edit/${product.id}`}>
                          <Button variant="outline" size="icon" title="Editar">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="icon" title="Deletar">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta ação não pode ser desfeita. Isso excluirá permanentemente o produto{' '}
                                <span className="font-bold">{product.name}</span>.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(product.id)}>
                                Deletar
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isStockUpdateDialogOpen} onOpenChange={setIsStockUpdateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Atualizar Estoque</DialogTitle>
            <DialogDescription>
              Ajuste a quantidade do estoque para o produto selecionado.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="stock-quantity" className="text-right">
                Quantidade
              </Label>
              <Input
                id="stock-quantity"
                type="number"
                value={stockUpdateQuantity}
                onChange={(e) => setStockUpdateQuantity(parseInt(e.target.value) || 0)}
                className="col-span-3"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsStockUpdateDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={() => handleStockUpdate(stockUpdateProductId!, 'add')}>
              <ArrowUp className="mr-2 h-4 w-4" /> Adicionar
            </Button>
            <Button variant="destructive" onClick={() => handleStockUpdate(stockUpdateProductId!, 'subtract')}>
              <ArrowDown className="mr-2 h-4 w-4" /> Remover
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProductsPage;