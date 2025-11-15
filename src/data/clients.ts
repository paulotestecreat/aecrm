import { Client } from '@/types/client';
import { v4 as uuidv4 } from 'uuid';

let clients: Client[] = [
  {
    id: uuidv4(),
    name: 'Ana Silva',
    whatsapp: '11987654321',
    instagram: '@anasilva_store',
    notes: 'Cliente fiel, sempre compra roupas femininas.',
    purchaseHistory: [],
  },
  {
    id: uuidv4(),
    name: 'Bruno Costa',
    whatsapp: '21912345678',
    instagram: '@brunocosta_shoes',
    notes: 'Interessado em calçados esportivos.',
    purchaseHistory: [],
  },
  {
    id: uuidv4(),
    name: 'Carla Dias',
    whatsapp: '31999887766',
    instagram: '',
    notes: 'Primeira compra recente, bom potencial.',
    purchaseHistory: [],
  },
];

export const getClients = (): Client[] => {
  return clients;
};

export const getClientById = (id: string): Client | undefined => {
  return clients.find(client => client.id === id);
};

export const createClient = (client: Omit<Client, 'id' | 'purchaseHistory'>): Client => {
  const newClient = { id: uuidv4(), ...client, purchaseHistory: [] };
  clients.push(newClient);
  return newClient;
};

export const updateClient = (id: string, updatedClient: Partial<Client>): Client | undefined => {
  const index = clients.findIndex(client => client.id === id);
  if (index !== -1) {
    clients[index] = { ...clients[index], ...updatedClient };
    return clients[index];
  }
  return undefined;
};

export const deleteClient = (id: string): boolean => {
  const initialLength = clients.length;
  clients = clients.filter(client => client.id !== id);
  return clients.length < initialLength;
};

export const addPurchaseToClientHistory = (clientId: string, saleId: string): void => {
  const client = getClientById(clientId);
  if (client && !client.purchaseHistory.includes(saleId)) {
    client.purchaseHistory.push(saleId);
  }
};