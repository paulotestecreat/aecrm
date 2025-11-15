"use client";

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sale } from '@/types/sale';
import { getSales, deleteSale } from '@/data/sales';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, Trash2, Eye } from 'lucide-react';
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
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const SalesPage = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [filteredSales, setFilteredSales] = useState<Sale[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    loadSales();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [sales, searchTerm, filterStatus]);

  const loadSales = () => {
    setSales(getSales());
  };

  const applyFilters = () => {
    let tempSales = sales;

    if (searchTerm) {
      tempSales = tempSales.filter(
        (sale) =>
          sale.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          sale.id.includes(searchTerm) ||
          sale.items.some(item => item.productName.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (filterStatus) {
      tempSales = tempSales.filter((sale) => sale.status === filterStatus);
    }

    setFilteredSales(tempSales);
  };

  const handleDelete = (id: string) => {
    if (deleteSale(id)) {
      showSuccess('Venda deletada com sucesso! Estoque de produtos revertido.');
      loadSales();
    } else {
      showError('Erro ao deletar venda.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Vendas</h1>
        <Link to="/dashboard/sales/new">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" /> Registrar Nova Venda
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Vendas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <Input
              placeholder="Buscar por cliente, ID da venda ou produto..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="p-2 border rounded-md bg-background text-foreground"
            >
              <option value="">Todos os Status</option>
              <option value="Concluída">Concluída</option>
              <option value="Pendente">Pendente</option>
              <option value="Cancelada">Cancelada</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID da Venda</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead>Itens</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Pagamento</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-center">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSales.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-4">
                      Nenhuma venda encontrada.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSales.map((sale) => (
                    <TableRow key={sale.id}>
                      <TableCell className="font-medium">{sale.id.substring(0, 8)}...</TableCell>
                      <TableCell>{sale.clientName}</TableCell>
                      <TableCell>{format(new Date(sale.date), 'dd/MM/yyyy', { locale: ptBR })}</TableCell>
                      <TableCell>
                        {sale.items.map(item => `${item.quantity}x ${item.productName}`).join(', ')}
                      </TableCell>
                      <TableCell className="text-right">R$ {sale.totalAmount.toFixed(2)}</TableCell>
                      <TableCell>{sale.paymentMethod}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          sale.status === 'Concluída' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                          sale.status === 'Pendente' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                          'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                        }`}>
                          {sale.status}
                        </span>
                      </TableCell>
                      <TableCell className="flex justify-center space-x-2">
                        {/* <Link to={`/dashboard/sales/view/${sale.id}`}>
                          <Button variant="outline" size="icon" title="Ver Detalhes">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link> */}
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
                                Esta ação não pode ser desfeita. Isso excluirá permanentemente a venda{' '}
                                <span className="font-bold">{sale.id.substring(0, 8)}...</span> e reverterá o estoque dos produtos.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(sale.id)}>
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
    </div>
  );
};

export default SalesPage;