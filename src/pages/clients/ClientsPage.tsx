"use client";

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Client } from '@/types/client';
import { getClients, deleteClient } from '@/data/clients';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, Edit, Trash2, MessageCircle, Instagram } from 'lucide-react';
import { showSuccess, showError } from '@/utils/toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

const ClientsPage = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [filteredClients, setFilteredClients] = useState<Client[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadClients();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [clients, searchTerm]);

  const loadClients = () => {
    setClients(getClients());
  };

  const applyFilters = () => {
    let tempClients = clients;

    if (searchTerm) {
      tempClients = tempClients.filter(
        (client) =>
          client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          client.whatsapp.includes(searchTerm) ||
          (client.instagram && client.instagram.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    setFilteredClients(tempClients);
  };

  const handleDelete = (id: string) => {
    if (deleteClient(id)) {
      showSuccess('Cliente deletado com sucesso!');
      loadClients();
    } else {
      showError('Erro ao deletar cliente.');
    }
  };

  const formatPhoneNumberForWhatsApp = (phone: string) => {
    // Remove non-numeric characters and add country code if missing (assuming Brazil +55)
    const cleanedPhone = phone.replace(/\D/g, '');
    if (cleanedPhone.length === 11 && cleanedPhone.startsWith('11')) { // Example for SP state
      return `55${cleanedPhone}`;
    } else if (cleanedPhone.length === 10) { // Other states without 9th digit
      return `55${cleanedPhone}`;
    } else if (cleanedPhone.length === 13 && cleanedPhone.startsWith('55')) { // Already formatted
      return cleanedPhone;
    }
    return `55${cleanedPhone}`; // Default to adding 55
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Clientes</h1>
        <Link to="/dashboard/clients/new">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" /> Cadastrar Cliente
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Clientes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Input
              placeholder="Buscar por nome, WhatsApp ou Instagram..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
            />
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>WhatsApp</TableHead>
                  <TableHead>Instagram</TableHead>
                  <TableHead className="text-center">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClients.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-4">
                      Nenhum cliente encontrado.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredClients.map((client) => (
                    <TableRow key={client.id}>
                      <TableCell className="font-medium">{client.name}</TableCell>
                      <TableCell>
                        <a
                          href={`https://wa.me/${formatPhoneNumberForWhatsApp(client.whatsapp)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-blue-600 hover:underline"
                        >
                          <MessageCircle className="h-4 w-4" /> {client.whatsapp}
                        </a>
                      </TableCell>
                      <TableCell>
                        {client.instagram ? (
                          <a
                            href={`https://instagram.com/${client.instagram.replace('@', '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-purple-600 hover:underline"
                          >
                            <Instagram className="h-4 w-4" /> {client.instagram}
                          </a>
                        ) : (
                          '-'
                        )}
                      </TableCell>
                      <TableCell className="flex justify-center space-x-2">
                        <Link to={`/dashboard/clients/edit/${client.id}`}>
                          <Button variant="outline" size="icon" title="Editar">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="icon" title="Deletar">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta ação não pode ser desfeita. Isso excluirá permanentemente o cliente{' '}
                                <span className="font-bold">{client.name}</span>.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(client.id)}>
                                Deletar
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ClientsPage;