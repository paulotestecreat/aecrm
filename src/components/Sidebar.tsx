"use client";

import React from 'react';
import { NavLink } from 'react-router-dom';
import { Package, Users, ShoppingCart, DollarSign, LayoutDashboard, Tag, Factory, FileText, Truck, ListChecks, LogOut, PiggyBank, BarChart3 } from 'lucide-react'; // Import PiggyBank for Caixa, BarChart3 for Reports
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

const Sidebar = () => {
  const { logout, username } = useAuth();

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'Produtos / Estoque', icon: Package, path: '/dashboard/products' },
    { name: 'Categorias', icon: ListChecks, path: '/dashboard/categories' },
    { name: 'Clientes', icon: Users, path: '/dashboard/clients' },
    { name: 'Vendas', icon: ShoppingCart, path: '/dashboard/sales' },
    { name: 'Orçamentos', icon: FileText, path: '/dashboard/quotes' },
    { name: 'Caixa', icon: PiggyBank, path: '/dashboard/cash-register' },
    { name: 'Relatórios de Caixa', icon: BarChart3, path: '/dashboard/cash-register-reports' },
    { name: 'Etiquetas', icon: Tag, path: '/dashboard/labels' },
    { name: 'Financeiro', icon: DollarSign, path: '/dashboard/finance' },
    // { name: 'Produção', icon: Factory, path: '/dashboard/production' }, // Removido
  ];

  return (
    <aside className="flex flex-col h-full w-64 border-r bg-sidebar text-sidebar-foreground p-4 shadow-md print:hidden">
      <div className="flex items-center justify-center h-16 border-b mb-6">
        <img src="/artes.png" alt="Empresa App Logo" className="h-10" />
      </div>
      <nav className="flex-1 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sidebar-foreground transition-all hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                isActive && "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
              )
            }
          >
            <item.icon className="h-5 w-5" />
            {item.name}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto pt-4 border-t">
        {username && (
          <div className="text-sm text-muted-foreground mb-2">
            Logado como: <span className="font-medium text-foreground">{username}</span>
          </div>
        )}
        <Button onClick={logout} className="w-full justify-start text-sidebar-foreground hover:bg-destructive hover:text-destructive-foreground">
          <LogOut className="h-5 w-5 mr-3" />
          Sair
        </Button>
      </div>
    </aside>
  );
};

export default Sidebar;