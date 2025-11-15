"use client";

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ProductForm from '@/components/products/ProductForm';
import { createProduct } from '@/data/products';
import { showSuccess, showError } from '@/utils/toast';
import * as z from 'zod';

const CreateProductPage = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (data: z.infer<typeof ProductForm.arguments[0]['initialData']>) => {
    setIsSubmitting(true);
    try {
      createProduct(data);
      showSuccess('Produto cadastrado com sucesso!');
      navigate('/dashboard/products');
    } catch (error) {
      showError('Erro ao cadastrar produto.');
      console.error('Failed to create product:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Cadastrar Novo Produto</h1>
      <Card>
        <CardHeader>
          <CardTitle>Detalhes do Produto</CardTitle>
        </CardHeader>
        <CardContent>
          <ProductForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateProductPage;