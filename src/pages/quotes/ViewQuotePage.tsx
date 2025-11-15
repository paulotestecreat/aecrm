"use client";

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getQuoteById } from '@/data/quotes';
import { showError, showSuccess } from '@/utils/toast';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ArrowLeft, ShoppingCart, CheckCircle, Printer } from 'lucide-react';
import { Quote } from '@/types/quote';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { convertQuoteToSale } from '@/data/quotes';

const ViewQuotePage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [quote, setQuote] = useState<Quote | undefined>(undefined);
  const [isConvertDialogOpen, setIsConvertDialogOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'Dinheiro' | 'Cartão de Crédito' | 'Cartão de Débito' | 'Pix' | 'Boleto' | 'Outro'>('Dinheiro');

  useEffect(() => {
    if (id) {
      const foundQuote = getQuoteById(id);
      if (foundQuote) {
        setQuote(foundQuote);
      } else {
        showError('Orçamento não encontrado.');
        navigate('/dashboard/quotes');
      }
    }
  }, [id, navigate]);

  const handleConvert = () => {
    if (quote) {
      const success = convertQuoteToSale(quote.id, paymentMethod);
      if (success) {
        showSuccess('Orçamento convertido em venda com sucesso!');
        setQuote(prev => prev ? { ...prev, status: 'Convertido em Venda' } : undefined); // Update local state
        setIsConvertDialogOpen(false);
        setPaymentMethod('Dinheiro');
        navigate('/dashboard/sales'); // Redirect to sales page
      } else {
        showError('Erro ao converter orçamento em venda.');
      }
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (!quote) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-lg text-muted-foreground">Carregando detalhes do orçamento...</p>
      </div>
    );
  }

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
    <div className="space-y-6 p-4 print:p-0">
      <div className="flex items-center justify-between print:hidden">
        <Button variant="outline" onClick={() => navigate('/dashboard/quotes')}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Voltar para Orçamentos
        </Button>
        <h1 className="text-3xl font-bold">Detalhes do Orçamento</h1>
        <div className="flex space-x-2">
          {quote.status !== 'Convertido em Venda' && quote.status !== 'Cancelado' && (
            <Button onClick={() => setIsConvertDialogOpen(true)}>
              <ShoppingCart className="mr-2 h-4 w-4" /> Converter para Venda
            </Button>
          )}
          <Button variant="secondary" onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" /> Imprimir
          </Button>
        </div>
      </div>

      <Card className="print:shadow-none print:border-none">
        <CardHeader className="flex flex-col items-center text-center print:pt-0">
          <img src="/artes.png" alt="Empresa App Logo" className="h-20 mb-4" />
          <CardTitle className="text-3xl font-bold">
            Orçamento <span className="print:hidden">#{quote.id.substring(0, 8)}...</span>
          </CardTitle>
          <CardDescription className="text-lg">
            Cliente: {quote.clientName} | Data: {format(new Date(quote.date), 'dd/MM/yyyy', { locale: ptBR })}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 p-6 print:p-0">
          <div>
            <h3 className="text-xl font-semibold mb-2">Status: <span className={`px-3 py-1 rounded-full text-base font-semibold ${getStatusClasses(quote.status)}`}>{quote.status}</span></h3>
          </div>
          <div>
            <h3 className="text-xl font-semibold mb-2">Itens:</h3>
            <ul className="list-disc pl-6 space-y-1">
              {quote.items.map((item, index) => (
                <li key={index} className="text-lg">
                  {item.quantity}x {item.productName} (R$ {item.priceAtQuote.toFixed(2)} cada)
                </li>
              ))}
            </ul>
          </div>
          <div className="text-right text-3xl font-bold pt-6 border-t border-gray-200 dark:border-gray-700">
            Total do Orçamento: R$ {quote.totalAmount.toFixed(2)}
          </div>
          {quote.notes && (
            <div>
              <h3 className="text-xl font-semibold mb-2">Observações:</h3>
              <p className="text-muted-foreground text-lg">{quote.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isConvertDialogOpen} onOpenChange={setIsConvertDialogOpen}>
        <DialogContent className="print:hidden">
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

export default ViewQuotePage;