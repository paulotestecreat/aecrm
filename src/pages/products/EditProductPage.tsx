"use client";

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ProductForm from '@/components/products/ProductForm';
import { getProductById, updateProduct } from '@/data/products';
import { showSuccess, showError } from '@/utils/toast';
import * as z from 'zod';
import { Product } from '@/types/product';

const EditProductPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (id) {
      const foundProduct = getProductById(id);
      if (foundProduct) {
        setProduct(foundProduct);
      } else {
        showError('Produto não encontrado.');
        navigate('/dashboard/products');
      }
    }
  }, [id, navigate]);

  const handleSubmit = (data: z.infer<typeof ProductForm.arguments[0]['initialData']>) => {
    setIsSubmitting(true);
    if (id) {
      try {
        updateProduct(id, data);
        showSuccess('Produto atualizado com sucesso!');
        navigate('/dashboard/products');
      } catch (error) {
        showError('Erro ao atualizar produto.');
        console.error('Failed to update product:', error);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  if (!product) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-lg text-muted-foreground">Carregando produto...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Editar Produto: {product.name}</h1>
      <Card>
        <CardHeader>
          <CardTitle>Detalhes do Produto</CardTitle>
        </CardHeader>
        <CardContent>
          <ProductForm initialData={product} onSubmit={handleSubmit} isSubmitting={isSubmitting} />
        </CardContent>
      </Card>
    </div>
  );
};

export default EditProductPage;