"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { CalendarIcon, DollarSign, TrendingUp, TrendingDown } from 'lucide-react';
import { format, parseISO, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { getCashRegisterReport } from '@/data/cashRegister';
import { CashRegisterSummary } from '@/types/cashRegister';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const CashRegisterReportPage = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annual'>('daily');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [reportData, setReportData] = useState<CashRegisterSummary[]>([]);

  useEffect(() => {
    if (selectedDate) {
      generateReport();
    }
  }, [selectedPeriod, selectedDate]);

  const generateReport = () => {
    if (selectedDate) {
      const data = getCashRegisterReport(selectedPeriod, selectedDate);
      setReportData(data);
    }
  };

  const getPeriodTitle = () => {
    if (!selectedDate) return "Selecione uma data";
    switch (selectedPeriod) {
      case 'daily':
        return `Relatório Diário: ${format(selectedDate, 'dd/MM/yyyy', { locale: ptBR })}`;
      case 'weekly':
        const startW = startOfWeek(selectedDate, { locale: ptBR });
        const endW = endOfWeek(selectedDate, { locale: ptBR });
        return `Relatório Semanal: ${format(startW, 'dd/MM/yyyy', { locale: ptBR })} - ${format(endW, 'dd/MM/yyyy', { locale: ptBR })}`;
      case 'monthly':
        return `Relatório Mensal: ${format(selectedDate, 'MMMM yyyy', { locale: ptBR })}`;
      case 'quarterly':
        const currentMonth = selectedDate.getMonth();
        let quarterLabel = '';
        if (currentMonth >= 0 && currentMonth <= 2) quarterLabel = '1º Trimestre';
        else if (currentMonth >= 3 && currentMonth <= 5) quarterLabel = '2º Trimestre';
        else if (currentMonth >= 6 && currentMonth <= 8) quarterLabel = '3º Trimestre';
        else quarterLabel = '4º Trimestre';
        return `Relatório Trimestral: ${quarterLabel} de ${format(selectedDate, 'yyyy', { locale: ptBR })}`;
      case 'annual':
        return `Relatório Anual: ${format(selectedDate, 'yyyy', { locale: ptBR })}`;
      default:
        return "Relatório";
    }
  };

  const totalOpeningBalance = reportData.reduce((sum, r) => sum + r.openingBalance, 0);
  const totalClosingBalance = reportData.reduce((sum, r) => sum + r.closingBalance, 0);
  const totalDeposits = reportData.reduce((sum, r) => sum + r.totalDeposits, 0);
  const totalWithdrawals = reportData.reduce((sum, r) => sum + r.totalWithdrawals, 0);
  const totalSales = reportData.reduce((sum, r) => sum + r.totalSales, 0);
  const totalExpenses = reportData.reduce((sum, r) => sum + r.totalExpenses, 0);
  const totalNetChange = reportData.reduce((sum, r) => sum + r.netChange, 0);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Relatórios de Caixa</h1>

      <Card>
        <CardHeader>
          <CardTitle>Filtros de Relatório</CardTitle>
          <CardDescription>Selecione o período e a data para gerar o relatório.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col md:flex-row gap-4">
          <Select onValueChange={(value: typeof selectedPeriod) => setSelectedPeriod(value)} value={selectedPeriod}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Selecionar Período" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Diário</SelectItem>
              <SelectItem value="weekly">Semanal</SelectItem>
              <SelectItem value="monthly">Mensal</SelectItem>
              <SelectItem value="quarterly">Trimestral</SelectItem>
              <SelectItem value="annual">Anual</SelectItem>
            </SelectContent>
          </Select>

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={cn(
                  "w-[240px] justify-start text-left font-normal",
                  !selectedDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {selectedDate ? (
                  format(selectedDate, 'dd/MM/yyyy', { locale: ptBR })
                ) : (
                  <span>Selecione uma data</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                initialFocus
                locale={ptBR}
              />
            </PopoverContent>
          </Popover>
        </CardContent>
      </Card>

      {selectedDate && (
        <Card>
          <CardHeader>
            <CardTitle>{getPeriodTitle()}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Saldo Inicial</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">R$ {totalOpeningBalance.toFixed(2)}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total de Entradas</CardTitle>
                  <TrendingUp className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">R$ {(totalDeposits + totalSales).toFixed(2)}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total de Saídas</CardTitle>
                  <TrendingDown className="h-4 w-4 text-red-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">R$ {(totalWithdrawals + totalExpenses).toFixed(2)}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Saldo Final</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${totalNetChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    R$ {totalClosingBalance.toFixed(2)}
                  </div>
                </CardContent>
              </Card>
            </div>

            <h3 className="text-xl font-semibold mt-6 mb-4">Detalhes por Dia</h3>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead className="text-right">Abertura</TableHead>
                    <TableHead className="text-right">Depósitos</TableHead>
                    <TableHead className="text-right">Vendas</TableHead>
                    <TableHead className="text-right">Retiradas</TableHead>
                    <TableHead className="text-right">Despesas</TableHead>
                    <TableHead className="text-right">Líquido</TableHead>
                    <TableHead className="text-right">Fechamento</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reportData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-4">
                        Nenhum dado de caixa encontrado para o período.
                      </TableCell>
                    </TableRow>
                  ) : (
                    reportData.map((summary) => (
                      <TableRow key={summary.date}>
                        <TableCell>{format(parseISO(summary.date), 'dd/MM/yyyy', { locale: ptBR })}</TableCell>
                        <TableCell className="text-right">R$ {summary.openingBalance.toFixed(2)}</TableCell>
                        <TableCell className="text-right text-green-600">R$ {summary.totalDeposits.toFixed(2)}</TableCell>
                        <TableCell className="text-right text-green-600">R$ {summary.totalSales.toFixed(2)}</TableCell>
                        <TableCell className="text-right text-red-600">R$ {summary.totalWithdrawals.toFixed(2)}</TableCell>
                        <TableCell className="text-right text-red-600">R$ {summary.totalExpenses.toFixed(2)}</TableCell>
                        <TableCell className={`text-right ${summary.netChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          R$ {summary.netChange.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right">R$ {summary.closingBalance.toFixed(2)}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            summary.isClosed ? 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300' :
                            'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                          }`}>
                            {summary.isClosed ? 'Fechado' : 'Aberto'}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CashRegisterReportPage;