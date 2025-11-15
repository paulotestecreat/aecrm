"use client";

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import SaleForm from '@/components/sales/SaleForm';
import { createSale } from '@/data/sales';
import { showSuccess, showError } from '@/utils/toast';
import * as z from 'zod';
import { format } from 'date-fns';

const CreateSalePage = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (data: z.infer<typeof SaleForm.arguments[0]['initialData']> & { clientName: string; totalAmount: number; }) => {
    setIsSubmitting(true);
    try {
      const newSale = {
        ...data,
        date: format(data.date, 'yyyy-MM-dd'), // Format date to string for storage
      };
      createSale(newSale);
      showSuccess('Venda registrada com sucesso!');
      navigate('/dashboard/sales');
    } catch (error) {
      showError('Erro ao registrar venda.');
      console.error('Failed to create sale:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Registrar Nova Venda</h1>
      <Card>
        <CardHeader>
          <CardTitle>Detalhes da Venda</CardTitle>
        </CardHeader>
        <CardContent>
          <SaleForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateSalePage;