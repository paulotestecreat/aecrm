import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import LoginPage from "./pages/LoginPage";
import DashboardLayout from "./layouts/DashboardLayout";
import DashboardPage from "./pages/DashboardPage";
import { AuthProvider } from "./contexts/AuthContext";
import ProductsPage from "./pages/products/ProductsPage";
import CreateProductPage from "./pages/products/CreateProductPage";
import EditProductPage from "./pages/products/EditProductPage";
import ClientsPage from "./pages/clients/ClientsPage";
import CreateClientPage from "./pages/clients/CreateClientPage";
import EditClientPage from "./pages/clients/EditClientPage";
import SalesPage from "./pages/sales/SalesPage";
import CreateSalePage from "./pages/sales/CreateSalePage";
import QuotesPage from "./pages/quotes/QuotesPage";
import CreateQuotePage from "./pages/quotes/CreateQuotePage";
import EditQuotePage from "./pages/quotes/EditQuotePage";
import ViewQuotePage from "./pages/quotes/ViewQuotePage";
import FinanceiroPage from "./pages/FinanceiroPage";
import LabelsPage from "./pages/labels/LabelsPage";
import CategoriesPage from "./pages/categories/CategoriesPage";
import CashRegisterPage from "./pages/cashRegister/CashRegisterPage";
import CashRegisterReportPage from "./pages/reports/CashRegisterReportPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="products" element={<ProductsPage />} />
              <Route path="products/new" element={<CreateProductPage />} />
              <Route path="products/edit/:id" element={<EditProductPage />} />
              <Route path="categories" element={<CategoriesPage />} />
              <Route path="clients" element={<ClientsPage />} />
              <Route path="clients/new" element={<CreateClientPage />} />
              <Route path="clients/edit/:id" element={<EditClientPage />} />
              <Route path="sales" element={<SalesPage />} />
              <Route path="sales/new" element={<CreateSalePage />} />
              <Route path="quotes" element={<QuotesPage />} />
              <Route path="quotes/new" element={<CreateQuotePage />} />
              <Route path="quotes/edit/:id" element={<EditQuotePage />} />
              <Route path="quotes/view/:id" element={<ViewQuotePage />} />
              <Route path="cash-register" element={<CashRegisterPage />} />
              <Route path="cash-register-reports" element={<CashRegisterReportPage />} />
              <Route path="finance" element={<FinanceiroPage />} />
              <Route path="labels" element={<LabelsPage />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              {/* Future routes for Production, Suppliers will go here */}
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;