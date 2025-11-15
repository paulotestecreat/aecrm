"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DollarSign, Lock, Unlock, PlusCircle, MinusCircle, History } from 'lucide-react';
import { showSuccess, showError } from '@/utils/toast';
import {
  getCashRegisterStatus,
  openCashRegister,
  closeCashRegister,
  recordCashMovement,
  getCashRegisterEntries,
} from '@/data/cashRegister';
import { CashRegisterEntry, CashRegisterStatus } from '@/types/cashRegister';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const CashRegisterPage = () => {
  const [status, setStatus] = useState<CashRegisterStatus>(getCashRegisterStatus());
  const [initialAmount, setInitialAmount] = useState<number>(0);
  const [closingAmount, setClosingAmount] = useState<number>(0);
  const [movementAmount, setMovementAmount] = useState<number>(0);
  const [movementDescription, setMovementDescription] = useState<string>('');
  const [isOpening, setIsOpening] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isRecordingMovement, setIsRecordingMovement] = useState(false);
  const [showHistoryDialog, setShowHistoryDialog] = useState(false);
  const [cashRegisterHistory, setCashRegisterHistory] = useState<CashRegisterEntry[]>([]);

  useEffect(() => {
    loadCashRegisterData();
  }, []);

  const loadCashRegisterData = () => {
    setStatus(getCashRegisterStatus());
    setCashRegisterHistory(getCashRegisterEntries());
  };

  const handleOpenCashRegister = async () => {
    setIsOpening(true);
    try {
      openCashRegister(initialAmount);
      showSuccess('Caixa aberto com sucesso!');
      loadCashRegisterData();
      setInitialAmount(0);
    } catch (error: any) {
      showError(error.message);
    } finally {
      setIsOpening(false);
    }
  };

  const handleCloseCashRegister = async () => {
    setIsClosing(true);
    try {
      closeCashRegister(closingAmount);
      showSuccess('Caixa fechado com sucesso!');
      loadCashRegisterData();
      setClosingAmount(0);
    } catch (error: any) {
      showError(error.message);
    } finally {
      setIsClosing(false);
    }
  };

  const handleRecordMovement = async (type: 'deposit' | 'withdrawal') => {
    setIsRecordingMovement(true);
    try {
      recordCashMovement(type, movementAmount, movementDescription);
      showSuccess(`Movimento de ${type === 'deposit' ? 'depósito' : 'retirada'} registrado com sucesso!`);
      loadCashRegisterData();
      setMovementAmount(0);
      setMovementDescription('');
    } catch (error: any) {
      showError(error.message);
    } finally {
      setIsRecordingMovement(false);
    }
  };

  const getMovementTypeLabel = (type: CashRegisterEntry['type']) => {
    switch (type) {
      case 'open': return 'Abertura';
      case 'close': return 'Fechamento';
      case 'deposit': return 'Depósito';
      case 'withdrawal': return 'Retirada';
      case 'sale': return 'Venda';
      case 'expense': return 'Despesa';
      default: return 'Movimento';
    }
  };

  const getMovementAmountClass = (type: CashRegisterEntry['type']) => {
    if (type === 'deposit' || type === 'open' || type === 'sale') return 'text-green-600';
    if (type === 'withdrawal' || type === 'expense') return 'text-red-600';
    return '';
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Controle de Caixa</h1>

      <Card>
        <CardHeader>
          <CardTitle>Status Atual do Caixa</CardTitle>
          <CardDescription>Gerencie a abertura e fechamento do seu caixa diário.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {status.isOpen ? (
                <Unlock className="h-6 w-6 text-green-500" />
              ) : (
                <Lock className="h-6 w-6 text-red-500" />
              )}
              <p className="text-lg font-semibold">
                Status: {status.isOpen ? 'Aberto' : 'Fechado'}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <DollarSign className="h-6 w-6 text-muted-foreground" />
              <p className="text-2xl font-bold">
                Saldo Atual: R$ {status.currentBalance.toFixed(2)}
              </p>
            </div>
          </div>

          {status.lastOpenedDate && (
            <p className="text-sm text-muted-foreground">
              Última abertura: {format(parseISO(status.lastOpenedDate), 'dd/MM/yyyy', { locale: ptBR })}
            </p>
          )}
          {status.lastClosedDate && (
            <p className="text-sm text-muted-foreground">
              Último fechamento: {format(parseISO(status.lastClosedDate), 'dd/MM/yyyy', { locale: ptBR })}
            </p>
          )}

          {!status.isOpen ? (
            <div className="space-y-2">
              <Label htmlFor="initial-amount">Valor de Abertura</Label>
              <Input
                id="initial-amount"
                type="number"
                step="0.01"
                value={initialAmount}
                onChange={(e) => setInitialAmount(parseFloat(e.target.value) || 0)}
                placeholder="0.00"
              />
              <Button onClick={handleOpenCashRegister} className="w-full" disabled={isOpening}>
                {isOpening ? 'Abrindo...' : 'Abrir Caixa'}
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="closing-amount">Valor de Fechamento</Label>
              <Input
                id="closing-amount"
                type="number"
                step="0.01"
                value={closingAmount}
                onChange={(e) => setClosingAmount(parseFloat(e.target.value) || 0)}
                placeholder="0.00"
              />
              <Button onClick={handleCloseCashRegister} className="w-full" variant="destructive" disabled={isClosing}>
                {isClosing ? 'Fechando...' : 'Fechar Caixa'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {status.isOpen && (
        <Card>
          <CardHeader>
            <CardTitle>Registrar Movimento</CardTitle>
            <CardDescription>Adicione depósitos ou registre retiradas do caixa.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="movement-amount">Valor</Label>
                <Input
                  id="movement-amount"
                  type="number"
                  step="0.01"
                  value={movementAmount}
                  onChange={(e) => setMovementAmount(parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="movement-description">Descrição</Label>
                <Input
                  id="movement-description"
                  type="text"
                  value={movementDescription}
                  onChange={(e) => setMovementDescription(e.target.value)}
                  placeholder="Ex: Troco inicial, Pagamento de conta"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => handleRecordMovement('deposit')}
                className="flex-1"
                disabled={isRecordingMovement || movementAmount <= 0 || !movementDescription}
              >
                <PlusCircle className="mr-2 h-4 w-4" /> Registrar Depósito
              </Button>
              <Button
                onClick={() => handleRecordMovement('withdrawal')}
                className="flex-1"
                variant="outline"
                disabled={isRecordingMovement || movementAmount <= 0 || !movementDescription}
              >
                <MinusCircle className="mr-2 h-4 w-4" /> Registrar Retirada
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Histórico de Movimentos</CardTitle>
          <Button variant="outline" size="icon" onClick={() => setShowHistoryDialog(true)} title="Ver Histórico Completo">
            <History className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data/Hora</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead className="text-right">Saldo Após</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cashRegisterHistory.slice(-5).reverse().map((entry) => ( // Show last 5 entries
                  <TableRow key={entry.id}>
                    <TableCell>{format(parseISO(`${entry.date}T${entry.time}`), 'dd/MM/yyyy HH:mm', { locale: ptBR })}</TableCell>
                    <TableCell>{getMovementTypeLabel(entry.type)}</TableCell>
                    <TableCell>{entry.description}</TableCell>
                    <TableCell className={`text-right font-medium ${getMovementAmountClass(entry.type)}`}>
                      {entry.amount >= 0 ? '+' : ''}R$ {entry.amount.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">R$ {entry.balanceAfter.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
                {cashRegisterHistory.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-4">
                      Nenhum movimento registrado.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showHistoryDialog} onOpenChange={setShowHistoryDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Histórico Completo do Caixa</DialogTitle>
            <DialogDescription>Todos os movimentos registrados no caixa.</DialogDescription>
          </DialogHeader>
          <div className="overflow-y-auto max-h-[70vh]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data/Hora</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead className="text-right">Saldo Após</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cashRegisterHistory.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell>{format(parseISO(`${entry.date}T${entry.time}`), 'dd/MM/yyyy HH:mm', { locale: ptBR })}</TableCell>
                    <TableCell>{getMovementTypeLabel(entry.type)}</TableCell>
                    <TableCell>{entry.description}</TableCell>
                    <TableCell className={`text-right font-medium ${getMovementAmountClass(entry.type)}`}>
                      {entry.amount >= 0 ? '+' : ''}R$ {entry.amount.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">R$ {entry.balanceAfter.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
                {cashRegisterHistory.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-4">
                      Nenhum movimento registrado.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CashRegisterPage;