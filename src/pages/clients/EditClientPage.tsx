"use client";

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ClientForm from '@/components/clients/ClientForm';
import { getClientById, updateClient } from '@/data/clients';
import { showSuccess, showError } from '@/utils/toast';
import * as z from 'zod';
import { Client } from '@/types/client';

const EditClientPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [client, setClient] = useState<Client | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (id) {
      const foundClient = getClientById(id);
      if (foundClient) {
        setClient(foundClient);
      } else {
        showError('Cliente não encontrado.');
        navigate('/dashboard/clients');
      }
    }
  }, [id, navigate]);

  const handleSubmit = (data: z.infer<typeof ClientForm.arguments[0]['initialData']>) => {
    setIsSubmitting(true);
    if (id) {
      try {
        updateClient(id, data);
        showSuccess('Cliente atualizado com sucesso!');
        navigate('/dashboard/clients');
      } catch (error) {
        showError('Erro ao atualizar cliente.');
        console.error('Failed to update client:', error);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  if (!client) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-lg text-muted-foreground">Carregando cliente...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Editar Cliente: {client.name}</h1>
      <Card>
        <CardHeader>
          <CardTitle>Detalhes do Cliente</CardTitle>
        </CardHeader>
        <CardContent>
          <ClientForm initialData={client} onSubmit={handleSubmit} isSubmitting={isSubmitting} />
        </CardContent>
      </Card>
    </div>
  );
};

export default EditClientPage;