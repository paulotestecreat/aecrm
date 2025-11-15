"use client";

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Quote } from '@/types/quote';
import { getQuotes, deleteQuote, convertQuoteToSale, updateQuote } from '@/data/quotes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, Edit, Trash2, Eye, ShoppingCart, CheckCircle } from 'lucide-react';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const QuotesPage = () => {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [filteredQuotes, setFilteredQuotes] = useState<Quote[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [convertQuoteId, setConvertQuoteId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'Dinheiro' | 'Cartão de Crédito' | 'Cartão de Débito' | 'Pix' | 'Boleto' | 'Outro'>('Dinheiro');
  const [isConvertDialogOpen, setIsConvertDialogOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadQuotes();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [quotes, searchTerm, filterStatus]);

  const loadQuotes = () => {
    setQuotes(getQuotes());
  };

  const applyFilters = () => {
    let tempQuotes = quotes;

    if (searchTerm) {
      tempQuotes = tempQuotes.filter(
        (quote) =>
          quote.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          quote.id.includes(searchTerm) ||
          quote.items.some(item => item.productName.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (filterStatus) {
      tempQuotes = tempQuotes.filter((quote) => quote.status === filterStatus);
    }

    setFilteredQuotes(tempQuotes);
  };

  const handleDelete = (id: string) => {
    if (deleteQuote(id)) {
      showSuccess('Orçamento deletado com sucesso!');
      loadQuotes();
    } else {
      showError('Erro ao deletar orçamento.');
    }
  };

  const handleConvert = () => {
    if (convertQuoteId) {
      const success = convertQuoteToSale(convertQuoteId, paymentMethod);
      if (success) {
        showSuccess('Orçamento convertido em venda com sucesso!');
        loadQuotes();
        setIsConvertDialogOpen(false);
        setConvertQuoteId(null);
        setPaymentMethod('Dinheiro');
      } else {
        showError('Erro ao converter orçamento em venda.');
      }
    }
  };

  const openConvertDialog = (quoteId: string) => {
    setConvertQuoteId(quoteId);
    setIsConvertDialogOpen(true);
  };

  const getStatusClasses = (status: Quote['status']) => {
    switch (status) {
      case 'Pendente':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'Aprovado':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'Rejeitado':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'Convertido em Venda':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'Cancelado':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
      default:
        return '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Orçamentos</h1>
        <Link to="/dashboard/quotes/new">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" /> Criar Novo Orçamento
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Orçamentos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <Input
              placeholder="Buscar por cliente, ID do orçamento ou produto..."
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
              <option value="Pendente">Pendente</option>
              <option value="Aprovado">Aprovado</option>
              <option value="Rejeitado">Rejeitado</option>
              <option value="Convertido em Venda">Convertido em Venda</option>
              <option value="Cancelado">Cancelado</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID Orçamento</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead>Itens</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-center">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredQuotes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-4">
                      Nenhum orçamento encontrado.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredQuotes.map((quote) => (
                    <TableRow key={quote.id}>
                      <TableCell className="font-medium">{quote.id.substring(0, 8)}...</TableCell>
                      <TableCell>{quote.clientName}</TableCell>
                      <TableCell>{format(new Date(quote.date), 'dd/MM/yyyy', { locale: ptBR })}</TableCell>
                      <TableCell>
                        {quote.items.map(item => `${item.quantity}x ${item.productName}`).join(', ')}
                      </TableCell>
                      <TableCell className="text-right">R$ {quote.totalAmount.toFixed(2)}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusClasses(quote.status)}`}>
                          {quote.status}
                        </span>
                      </TableCell>
                      <TableCell className="flex justify-center space-x-2">
                        <Link to={`/dashboard/quotes/view/${quote.id}`}>
                          <Button variant="outline" size="icon" title="Ver Detalhes">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                        {quote.status !== 'Convertido em Venda' && quote.status !== 'Cancelado' && (
                          <>
                            <Link to={`/dashboard/quotes/edit/${quote.id}`}>
                              <Button variant="outline" size="icon" title="Editar">
                                <Edit className="h-4 w-4" />
                              </Button>
                            </Link>
                            <Button
                              variant="secondary"
                              size="icon"
                              title="Converter para Venda"
                              onClick={() => openConvertDialog(quote.id)}
                            >
                              <ShoppingCart className="h-4 w-4" />
                            </Button>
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
                                    Esta ação não pode ser desfeita. Isso excluirá permanentemente o orçamento{' '}
                                    <span className="font-bold">{quote.id.substring(0, 8)}...</span>.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDelete(quote.id)}>
                                    Deletar
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isConvertDialogOpen} onOpenChange={setIsConvertDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Converter Orçamento em Venda</DialogTitle>
            <DialogDescription>
              Selecione o método de pagamento para converter o orçamento em uma venda concluída.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="payment-method" className="text-right">
                Método de Pagamento
              </Label>
              <Select onValueChange={(value) => setPaymentMethod(value as any)} defaultValue={paymentMethod}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Selecione o método de pagamento" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Dinheiro">Dinheiro</SelectItem>
                  <SelectItem value="Cartão de Crédito">Cartão de Crédito</SelectItem>
                  <SelectItem value="Cartão de Débito">Cartão de Débito</SelectItem>
                  <SelectItem value="Pix">Pix</SelectItem>
                  <SelectItem value="Boleto">Boleto</SelectItem>
                  <SelectItem value="Outro">Outro</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsConvertDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleConvert}>
              <CheckCircle className="mr-2 h-4 w-4" /> Converter
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default QuotesPage;