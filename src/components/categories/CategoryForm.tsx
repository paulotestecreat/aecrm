"use client";

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Category } from '@/types/category';

const categoryFormSchema = z.object({
  name: z.string().min(1, { message: 'Nome da categoria é obrigatório.' }),
});

interface CategoryFormProps {
  initialData?: Category;
  onSubmit: (data: z.infer<typeof categoryFormSchema>) => void;
  isSubmitting: boolean;
}

const CategoryForm = ({ initialData, onSubmit, isSubmitting }: CategoryFormProps) => {
  const form = useForm<z.infer<typeof categoryFormSchema>>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: initialData || {
      name: '',
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome da Categoria</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Roupas, Calçados, Acessórios" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando...' : 'Salvar Categoria'}
        </Button>
      </form>
    </Form>
  );
};

export default CategoryForm;