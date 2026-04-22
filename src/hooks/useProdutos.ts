import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface Produto {
  id: number;
  name: string;
  category: string;
  brand: string;
  sku: string;
  barcode?: string;
  costPrice: number;
  sellPrice: number;
  sizes: string[];
  colors: string[];
  createdAt: string;
  updatedAt: string;
}

export interface VarianteEstoque {
  size: string;
  color: string;
  qty: number;
  status: "ok" | "low" | "out";
}

export interface PdvProduto extends Produto {
  estoque: VarianteEstoque[];
}

export interface PagedResponse<T> { items: T[]; total: number }

export function useProdutos(search?: string, category?: string, limit = 50, offset = 0) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (category) params.set("category", category);
  params.set("limit", String(limit));
  params.set("offset", String(offset));

  return useQuery({
    queryKey: ["produtos", search, category, limit, offset],
    queryFn: () => api.get<PagedResponse<Produto>>(`/produtos?${params}`),
  });
}

export function useProdutosPdv(search?: string) {
  const params = new URLSearchParams({ limit: "50", offset: "0" });
  if (search) params.set("search", search);

  return useQuery({
    queryKey: ["produtos-pdv", search],
    queryFn: () => api.get<PagedResponse<PdvProduto>>(`/vendas/produtos?${params}`),
  });
}

export interface ProdutoPayload {
  name: string;
  category: string;
  brand: string;
  sku: string;
  barcode?: string;
  costPrice: number;
  sellPrice: number;
  sizes: string[];
  colors: string[];
}

export function useCreateProduto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ProdutoPayload) => api.post<Produto>("/produtos", body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["produtos"] }),
  });
}

export function useUpdateProduto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: ProdutoPayload }) =>
      api.patch<Produto>(`/produtos/${id}`, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["produtos"] }),
  });
}

export function useDeleteProduto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`/produtos/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["produtos"] }),
  });
}
