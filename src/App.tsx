import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/lib/auth";
import AppLayout from "./components/AppLayout";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import VendasPage from "./pages/VendasPage";
import ProdutosPage from "./pages/ProdutosPage";
import EstoquePage from "./pages/EstoquePage";
import ClientesPage from "./pages/ClientesPage";
import FinanceiroPage from "./pages/FinanceiroPage";
import FiscalPage from "./pages/FiscalPage";
import FornecedoresPage from "./pages/FornecedoresPage";
import RelatoriosPage from "./pages/RelatoriosPage";
import AnalisePreditivaPage from "./pages/AnalisePreditivaPage";
import ConfiguracoesPage from "./pages/ConfiguracoesPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 1000 * 30 },
  },
});

function ProtectedRoutes() {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/vendas" element={<VendasPage />} />
        <Route path="/produtos" element={<ProdutosPage />} />
        <Route path="/estoque" element={<EstoquePage />} />
        <Route path="/clientes" element={<ClientesPage />} />
        <Route path="/financeiro" element={<FinanceiroPage />} />
        <Route path="/fiscal" element={<FiscalPage />} />
        <Route path="/fornecedores" element={<FornecedoresPage />} />
        <Route path="/relatorios" element={<RelatoriosPage />} />
        <Route path="/analise-preditiva" element={<AnalisePreditivaPage />} />
        <Route path="/configuracoes" element={<ConfiguracoesPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AppLayout>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="*" element={<ProtectedRoutes />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
