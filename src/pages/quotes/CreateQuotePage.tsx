"use client";

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import QuoteForm from '@/components/quotes/QuoteForm';
import { createQuote } from '@/data/quotes';
import { showSuccess, showError } from '@/utils/toast';
import * as z from 'zod';
import { format } from 'date-fns';

const CreateQuotePage = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (data: z.infer<typeof QuoteForm.arguments[0]['initialData']> & { clientName: string; totalAmount: number; }) => {
    setIsSubmitting(true);
    try {
      const newQuote = {
        ...data,
        date: format(data.date, 'yyyy-MM-dd'), // Format date to string for storage
      };
      createQuote(newQuote);
      showSuccess('Orçamento criado com sucesso!');
      navigate('/dashboard/quotes');
    } catch (error) {
      showError('Erro ao criar orçamento.');
      console.error('Failed to create quote:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Criar Novo Orçamento</h1>
      <Card>
        <CardHeader>
          <CardTitle>Detalhes do Orçamento</CardTitle>
        </CardHeader>
        <CardContent>
          <QuoteForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateQuotePage;