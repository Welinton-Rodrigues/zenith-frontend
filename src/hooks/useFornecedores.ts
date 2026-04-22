import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { PagedResponse } from "./useProdutos";

export interface Fornecedor {
  id: number;
  name: string;
  contact: string;
  phone?: string;
  email: string;
  totalOrders: number;
  totalSpent: number;
  createdAt: string;
}

export function useFornecedores(search?: string, limit = 50, offset = 0) {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  if (search) params.set("search", search);

  return useQuery({
    queryKey: ["fornecedores", search, limit, offset],
    queryFn: () => api.get<PagedResponse<Fornecedor>>(`/fornecedores?${params}`),
  });
}

export interface FornecedorPayload {
  name: string;
  contact: string;
  phone?: string;
  email: string;
}

export function useCreateFornecedor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: FornecedorPayload) => api.post<Fornecedor>("/fornecedores", body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["fornecedores"] }),
  });
}

export function useUpdateFornecedor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: FornecedorPayload }) =>
      api.patch<Fornecedor>(`/fornecedores/${id}`, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["fornecedores"] }),
  });
}

export function useDeleteFornecedor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`/fornecedores/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["fornecedores"] }),
  });
}
