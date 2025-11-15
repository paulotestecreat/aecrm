"use client";

import React from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { SaleItem } from '@/types/sale';

interface LabelCardProps {
  clientName: string;
  date: Date;
  storeName: string;
  storeAddress: string;
  storePhone: string;
  storeInstagram: string;
  storeLogoUrl: string;
  saleItems?: SaleItem[]; // New prop for sale items
}

const LabelCard = ({
  clientName,
  date,
  storeName,
  storeAddress,
  storePhone,
  storeInstagram,
  storeLogoUrl,
  saleItems,
}: LabelCardProps) => {
  return (
    <div className="w-full max-w-sm p-6 border border-gray-300 rounded-lg shadow-md bg-white text-gray-800 print:shadow-none print:border-none print:p-0">
      <div className="flex flex-col items-center text-center mb-4">
        {storeLogoUrl && (
          <img src={storeLogoUrl} alt={storeName} className="h-16 mb-2" />
        )}
        <h2 className="text-xl font-bold">{storeName}</h2>
        <p className="text-sm text-gray-600">{storeAddress}</p>
        <p className="text-sm text-gray-600">Tel: {storePhone}</p>
        {storeInstagram && (
          <p className="text-sm text-gray-600">Instagram: {storeInstagram}</p>
        )}
      </div>

      <div className="border-t border-b border-dashed border-gray-300 py-4 mb-4 text-center">
        <p className="text-lg font-semibold">Para: {clientName}</p>
      </div>

      {saleItems && saleItems.length > 0 && (
        <div className="mb-4">
          <h3 className="text-md font-semibold mb-2">Itens da Venda:</h3>
          <ul className="list-disc pl-5 text-sm text-gray-700">
            {saleItems.map((item, index) => (
              <li key={index}>
                {item.quantity}x {item.productName} (R$ {item.priceAtSale.toFixed(2)})
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="text-sm text-gray-500 text-right">
        <p>Data: {format(date, 'dd/MM/yyyy', { locale: ptBR })}</p>
      </div>
    </div>
  );
};

export default LabelCard;