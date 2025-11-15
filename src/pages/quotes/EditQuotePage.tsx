"use client";

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import QuoteForm from '@/components/quotes/QuoteForm';
import { getQuoteById, updateQuote } from '@/data/quotes';
import { showSuccess, showError } from '@/utils/toast';
import * as z from 'zod';
import { Quote } from '@/types/quote';
import { format } from 'date-fns';

const EditQuotePage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [quote, setQuote] = useState<Quote | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleSubmit = (data: z.infer<typeof QuoteForm.arguments[0]['initialData']> & { clientName: string; totalAmount: number; }) => {
    setIsSubmitting(true);
    if (id) {
      try {
        const updatedQuoteData = {
          ...data,
          date: format(data.date, 'yyyy-MM-dd'), // Format date to string for storage
        };
        updateQuote(id, updatedQuoteData);
        showSuccess('Orçamento atualizado com sucesso!');
        navigate('/dashboard/quotes');
      } catch (error) {
        showError('Erro ao atualizar orçamento.');
        console.error('Failed to update quote:', error);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  if (!quote) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-lg text-muted-foreground">Carregando orçamento...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Editar Orçamento: {quote.id.substring(0, 8)}...</h1>
      <Card>
        <CardHeader>
          <CardTitle>Detalhes do Orçamento</CardTitle>
        </CardHeader>
        <CardContent>
          <QuoteForm initialData={quote} onSubmit={handleSubmit} isSubmitting={isSubmitting} />
        </CardContent>
      </Card>
    </div>
  );
};

export default EditQuotePage;