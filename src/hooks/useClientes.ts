import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { PagedResponse } from "./useProdutos";

export interface Cliente {
  id: number;
  name: string;
  cpf: string;
  phone?: string;
  email: string;
  purchases: number;
  totalSpent: number;
  recurring: boolean;
  createdAt: string;
}

export interface ClientePayload {
  name: string;
  cpf: string;
  phone?: string;
  email: string;
}

export function useClientes(search?: string, limit = 50, offset = 0) {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  if (search) params.set("search", search);

  return useQuery({
    queryKey: ["clientes", search, limit, offset],
    queryFn: () => api.get<PagedResponse<Cliente>>(`/clientes?${params}`),
  });
}

export function useCreateCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ClientePayload) => api.post<Cliente>("/clientes", body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["clientes"] }),
  });
}

export function useUpdateCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: ClientePayload }) =>
      api.patch<Cliente>(`/clientes/${id}`, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["clientes"] }),
  });
}

export function useDeleteCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`/clientes/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["clientes"] }),
  });
}
