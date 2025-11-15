"use client";

import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { CalendarIcon, PlusCircle, MinusCircle, XCircle, UserPlus } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Client } from '@/types/client';
import { Product } from '@/types/product';
import { getClients, createClient } from '@/data/clients'; // Import createClient
import { getProducts } from '@/data/products';
import { Sale } from '@/types/sale';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import ClientForm from '@/components/clients/ClientForm'; // Import ClientForm
import { showSuccess, showError } from '@/utils/toast';

const saleFormSchema = z.object({
  clientId: z.string().nullable().optional().transform(e => e === "" ? null : e), // Allow null or empty string, transform empty to null
  date: z.date({ required_error: 'Data da venda é obrigatória.' }),
  items: z.array(
    z.object({
      productId: z.string().min(1, { message: 'Produto é obrigatório.' }),
      quantity: z.coerce.number().min(1, { message: 'Quantidade deve ser no mínimo 1.' }),
    })
  ).min(1, { message: 'Adicione pelo menos um item à venda.' }),
  paymentMethod: z.enum(['Dinheiro', 'Cartão de Crédito', 'Cartão de Débito', 'Pix', 'Boleto', 'Outro'], {
    required_error: 'Método de pagamento é obrigatório.',
  }),
  status: z.enum(['Concluída', 'Pendente', 'Cancelada'], {
    required_error: 'Status da venda é obrigatório.',
  }),
  notes: z.string().optional(),
});

interface SaleFormProps {
  initialData?: Sale;
  onSubmit: (data: z.infer<typeof saleFormSchema> & { clientName: string; totalAmount: number; }) => void;
  isSubmitting: boolean;
}

const SaleForm = ({ initialData, onSubmit, isSubmitting }: SaleFormProps) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isNewClientDialogOpen, setIsNewClientDialogOpen] = useState(false);
  const [isNewClientSubmitting, setIsNewClientSubmitting] = useState(false);

  useEffect(() => {
    setClients(getClients());
    setProducts(getProducts());
  }, []);

  const form = useForm<z.infer<typeof saleFormSchema>>({
    resolver: zodResolver(saleFormSchema),
    defaultValues: initialData ? {
      ...initialData,
      clientId: initialData.clientId || "none", // Ensure "none" if not present
      date: new Date(initialData.date),
      items: initialData.items.map(item => ({ productId: item.productId, quantity: item.quantity })),
    } : {
      clientId: "none", // Default to "none" for no client
      date: new Date(),
      items: [{ productId: '', quantity: 1 }],
      paymentMethod: 'Dinheiro',
      status: 'Pendente',
      notes: '',
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'items',
  });

  const watchItems = form.watch('items');
  const totalAmount = watchItems.reduce((sum, item) => {
    const product = products.find(p => p.id === item.productId);
    return sum + (product ? product.salePrice * item.quantity : 0);
  }, 0);

  const handleClientChange = (value: string) => {
    form.setValue('clientId', value === "none" ? null : value); // Transform "none" to null
  };

  const handleNewClientSubmit = (data: z.infer<typeof ClientForm.arguments[0]['initialData']>) => {
    setIsNewClientSubmitting(true);
    try {
      const newClient = createClient(data);
      setClients(prevClients => [...prevClients, newClient]);
      form.setValue('clientId', newClient.id); // Select the newly created client
      showSuccess('Novo cliente cadastrado com sucesso!');
      setIsNewClientDialogOpen(false);
    } catch (error) {
      showError('Erro ao cadastrar novo cliente.');
      console.error('Failed to create new client:', error);
    } finally {
      setIsNewClientSubmitting(false);
    }
  };

  const handleSubmitWithTotal = (data: z.infer<typeof saleFormSchema>) => {
    let clientNameForSale: string;
    if (data.clientId === null) {
      clientNameForSale = 'Cliente Avulso';
    } else {
      const client = clients.find(c => c.id === data.clientId);
      if (!client) {
        form.setError('clientId', { message: 'Cliente selecionado inválido.' });
        return;
      }
      clientNameForSale = client.name;
    }
    onSubmit({ ...data, clientName: clientNameForSale, totalAmount });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmitWithTotal)} className="space-y-6">
        <div className="flex items-end gap-2">
          <FormField
            control={form.control}
            name="clientId"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Cliente</FormLabel>
                <Select onValueChange={handleClientChange} value={field.value || "none"}> {/* Use "none" as default value */}
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um cliente ou adicione um novo" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="none">Sem Cliente</SelectItem> {/* Changed value to "none" */}
                    {clients.map(client => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.name} ({client.phone})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <Dialog open={isNewClientDialogOpen} onOpenChange={setIsNewClientDialogOpen}>
            <DialogTrigger asChild>
              <Button type="button" variant="outline" size="icon" title="Adicionar Novo Cliente">
                <UserPlus className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Cadastrar Novo Cliente</DialogTitle>
                <DialogDescription>
                  Preencha os detalhes para adicionar um novo cliente.
                </DialogDescription>
              </DialogHeader>
              <ClientForm onSubmit={handleNewClientSubmit} isSubmitting={isNewClientSubmitting} />
            </DialogContent>
          </Dialog>
        </div>

        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Data da Venda</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-[240px] pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP", { locale: ptBR })
                      ) : (
                        <span>Selecione uma data</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) =>
                      date > new Date() || date < new Date("1900-01-01")
                    }
                    initialFocus
                    locale={ptBR}
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />

        <div>
          <FormLabel>Itens da Venda</FormLabel>
          <div className="space-y-4 mt-2">
            {fields.map((item, index) => (
              <div key={item.id} className="flex flex-col md:flex-row gap-2 items-end border p-3 rounded-md">
                <FormField
                  control={form.control}
                  name={`items.${index}.productId`}
                  render={({ field }) => (
                    <FormItem className="flex-1 w-full">
                      <FormLabel>Produto</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione um produto" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {products.map(product => (
                            <SelectItem key={product.id} value={product.id}>
                              {product.name} (R$ {product.salePrice.toFixed(2)})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`items.${index}.quantity`}
                  render={({ field }) => (
                    <FormItem className="w-24">
                      <FormLabel>Qtd</FormLabel>
                      <FormControl>
                        <Input type="number" min="1" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  onClick={() => remove(index)}
                  className="mt-2 md:mt-0"
                >
                  <XCircle className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              onClick={() => append({ productId: '', quantity: 1 })}
              className="w-full"
            >
              <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Item
            </Button>
          </div>
          {form.formState.errors.items && (
            <p className="text-sm font-medium text-destructive mt-2">
              {form.formState.errors.items.message}
            </p>
          )}
        </div>

        <div className="text-right text-2xl font-bold mt-4">
          Total: R$ {totalAmount.toFixed(2)}
        </div>

        <FormField
          control={form.control}
          name="paymentMethod"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Método de Pagamento</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o método de pagamento" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Dinheiro">Dinheiro</SelectItem>
                  <SelectItem value="Cartão de Crédito">Cartão de Crédito</SelectItem>
                  <SelectItem value="Cartão de Débito">Cartão de Débito</SelectItem>
                  <SelectItem value="Pix">Pix</SelectItem>
                  <SelectItem value="Boleto">Boleto</SelectItem>
                  <SelectItem value="Outro">Outro</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Status da Venda</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o status" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Pendente">Pendente</SelectItem>
                  <SelectItem value="Concluída">Concluída</SelectItem>
                  <SelectItem value="Cancelada">Cancelada</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Observações (Opcional)</FormLabel>
              <FormControl>
                <Textarea placeholder="Informações adicionais sobre a venda" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Registrando...' : 'Registrar Venda'}
        </Button>
      </form>
    </Form>
  );
};

export default SaleForm;