"use client";

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { getDailySales } from '@/data/sales';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { getProducts } from '@/data/products';
import { getPendingQuotesCount } from '@/data/quotes'; // Import the new function
import { AlertCircle, FileText } from 'lucide-react';

const DashboardPage = () => {
  const { username } = useAuth();
  const [dailySalesTotal, setDailySalesTotal] = useState<number>(0);
  const [lowStockProductsCount, setLowStockProductsCount] = useState<number>(0);
  const [pendingQuotesCount, setPendingQuotesCount] = useState<number>(0); // New state for pending quotes

  useEffect(() => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const salesToday = getDailySales(today);
    const total = salesToday.reduce((sum, sale) => sum + sale.totalAmount, 0);
    setDailySalesTotal(total);

    const products = getProducts();
    const lowStock = products.filter(p => p.currentStock <= p.minStock);
    setLowStockProductsCount(lowStock.length);

    setPendingQuotesCount(getPendingQuotesCount()); // Get pending quotes count
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Bem-vindo, {username || 'Usuário'}!</h1>
      <p className="text-lg text-muted-foreground">Este é o seu painel principal. Use a barra lateral para navegar pelos módulos.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Vendas do Dia</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">R$ {dailySalesTotal.toFixed(2)}</p>
            <p className="text-sm text-muted-foreground">Total de vendas concluídas hoje.</p>
          </CardContent>
        </Card>

        <Card className={lowStockProductsCount > 0 ? "border-yellow-500 bg-yellow-50 dark:bg-yellow-950" : ""}>
          <CardHeader className="flex flex-row items-center space-x-2">
            {lowStockProductsCount > 0 && <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />}
            <CardTitle>Estoque Crítico</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{lowStockProductsCount}</p>
            <p className="text-sm text-muted-foreground">
              {lowStockProductsCount === 0 ? 'Nenhum produto com estoque baixo.' : `Produto(s) com estoque abaixo do mínimo.`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center space-x-2">
            <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <CardTitle>Orçamentos Pendentes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{pendingQuotesCount}</p>
            <p className="text-sm text-muted-foreground">
              {pendingQuotesCount === 0 ? 'Nenhum orçamento pendente ou aprovado.' : `Orçamento(s) aguardando ação.`}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;