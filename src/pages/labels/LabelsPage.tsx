"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Sale } from '@/types/sale';
import { getSales } from '@/data/sales';
import LabelCard from '@/components/labels/LabelCard';
import { Printer } from 'lucide-react';
import { showError } from '@/utils/toast';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

// Placeholder store information
const storeInfo = {
  name: "Minha Loja Incrível",
  address: "Rua Exemplo, 123 - Centro, Cidade - UF",
  phone: "(XX) XXXX-XXXX",
  instagram: "@minhalojaincrevel",
  logoUrl: "/artes.png", // Using the existing logo
};

const LabelsPage = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [selectedSaleId, setSelectedSaleId] = useState<string | null>("none"); // Default to "none"
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);

  useEffect(() => {
    setSales(getSales());
  }, []);

  const handleSaleChange = (saleId: string) => {
    setSelectedSaleId(saleId);
    const sale = sales.find(s => s.id === saleId);
    setSelectedSale(saleId === "none" ? null : (sale || null)); // Handle "none"
  };

  const handlePrint = () => {
    if (!selectedSaleId || selectedSaleId === "none" || !selectedSale) {
      showError('Por favor, selecione uma venda para gerar a etiqueta.');
      return;
    }
    window.print();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold print:hidden">Gerar Etiquetas</h1>

      <Card className="print:hidden">
        <CardHeader>
          <CardTitle>Selecione a Venda</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            <Label htmlFor="sale-select">Venda</Label>
            <Select onValueChange={handleSaleChange} value={selectedSaleId || "none"}> {/* Use "none" as default value */}
              <SelectTrigger id="sale-select">
                <SelectValue placeholder="Selecione uma venda" />
              </SelectTrigger>
              <SelectContent>
                {sales.length === 0 ? (
                  <SelectItem value="none" disabled>Nenhuma venda disponível</SelectItem> // Changed value to "none"
                ) : (
                  sales.map(sale => (
                    <SelectItem key={sale.id} value={sale.id}>
                      Venda #{sale.id.substring(0, 8)}... - {sale.clientName} (R$ {sale.totalAmount.toFixed(2)}) - {format(new Date(sale.date), 'dd/MM/yyyy', { locale: ptBR })}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>

            <Button onClick={handlePrint} disabled={selectedSaleId === "none"}> {/* Disable if "none" is selected */}
              <Printer className="mr-2 h-4 w-4" /> Imprimir Etiqueta
            </Button>
          </div>
        </CardContent>
      </Card>

      {selectedSale && (
        <div className="flex justify-center mt-8">
          <LabelCard
            clientName={selectedSale.clientName}
            date={new Date(selectedSale.date)}
            storeName={storeInfo.name}
            storeAddress={storeInfo.address}
            storePhone={storeInfo.phone}
            storeInstagram={storeInfo.instagram}
            storeLogoUrl={storeInfo.logoUrl}
            saleItems={selectedSale.items}
          />
        </div>
      )}
    </div>
  );
};

export default LabelsPage;