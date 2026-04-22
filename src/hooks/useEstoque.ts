import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { PagedResponse } from "./useProdutos";

export interface EstoqueItem {
  id: number;
  produtoId: number;
  name: string;
  sku: string;
  size: string;
  color: string;
  qty: number;
  minQty: number;
  status: "ok" | "low" | "out";
}

export interface EstoqueMovimento {
  id: number;
  produtoId: number;
  product: string;
  tipo: "entrada" | "saida";
  qty: number;
  motivo: string;
  date: string;
}

export function useEstoque(search?: string, status?: string, limit = 50, offset = 0) {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  if (search) params.set("search", search);
  if (status) params.set("status", status);

  return useQuery({
    queryKey: ["estoque", search, status, limit, offset],
    queryFn: () => api.get<PagedResponse<EstoqueItem>>(`/estoque?${params}`),
  });
}

export function useEstoqueMovimentos(limit = 20, offset = 0) {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  return useQuery({
    queryKey: ["estoque-movimentos", limit, offset],
    queryFn: () => api.get<PagedResponse<EstoqueMovimento>>(`/estoque/movimentacoes?${params}`),
  });
}

export function useAjustarEstoque() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { produtoId: number; size: string; color: string; qty: number; tipo: string; motivo: string }) =>
      api.post("/estoque/ajuste", body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["estoque"] });
      qc.invalidateQueries({ queryKey: ["estoque-movimentos"] });
    },
  });
}
