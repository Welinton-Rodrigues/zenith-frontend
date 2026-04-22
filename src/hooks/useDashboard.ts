import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface DashboardSummary {
  faturamentoHoje: number;
  vendasHoje: number;
  ticketMedio: number;
  produtosEmFalta: number;
}

export interface VendasMesItem { month: string; vendas: number }
export interface TopProdutoItem { name: string; value: number }
export interface MargemCategoriaItem { category: string; margem: number }

export function useDashboardSummary() {
  return useQuery({
    queryKey: ["dashboard", "summary"],
    queryFn: () => api.get<DashboardSummary>("/dashboard/summary"),
    refetchInterval: 30_000,
  });
}

export function useVendasPorMes() {
  return useQuery({
    queryKey: ["dashboard", "vendas-por-mes"],
    queryFn: () => api.get<VendasMesItem[]>("/dashboard/vendas-por-mes"),
  });
}

export function useTopProdutos() {
  return useQuery({
    queryKey: ["dashboard", "top-produtos"],
    queryFn: () => api.get<TopProdutoItem[]>("/dashboard/produtos-top-vendidos"),
  });
}

export function useMargemPorCategoria() {
  return useQuery({
    queryKey: ["dashboard", "margem-categoria"],
    queryFn: () => api.get<MargemCategoriaItem[]>("/dashboard/margem-por-categoria"),
  });
}

export function useVendasPorPeriodo(inicio?: string, fim?: string) {
  const params = new URLSearchParams();
  if (inicio) params.set("inicio", inicio);
  if (fim) params.set("fim", fim);
  return useQuery({
    queryKey: ["dashboard", "vendas-periodo", inicio, fim],
    queryFn: () => api.get<VendasMesItem[]>(`/dashboard/vendas-por-periodo?${params}`),
  });
}
