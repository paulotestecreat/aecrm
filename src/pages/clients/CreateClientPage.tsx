"use client";

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ClientForm from '@/components/clients/ClientForm';
import { createClient } from '@/data/clients';
import { showSuccess, showError } from '@/utils/toast';
import * as z from 'zod';

const CreateClientPage = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (data: z.infer<typeof ClientForm.arguments[0]['initialData']>) => {
    setIsSubmitting(true);
    try {
      createClient(data);
      showSuccess('Cliente cadastrado com sucesso!');
      navigate('/dashboard/clients');
    } catch (error) {
      showError('Erro ao cadastrar cliente.');
      console.error('Failed to create client:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Cadastrar Novo Cliente</h1>
      <Card>
        <CardHeader>
          <CardTitle>Detalhes do Cliente</CardTitle>
        </CardHeader>
        <CardContent>
          <ClientForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateClientPage;