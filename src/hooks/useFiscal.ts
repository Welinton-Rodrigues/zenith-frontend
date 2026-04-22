import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { PagedResponse } from "./useProdutos";

export interface NotaFiscal {
  id: number;
  numero: string;
  tipo: "NFCE" | "NFE";
  cliente?: { id: number; name: string };
  valor: number;
  data: string;
  status: "AUTORIZADA" | "PENDENTE" | "REJEITADA";
  chave?: string;
}

export interface NotasSummary { autorizadas: number; pendentes: number; rejeitadas: number }

export function useNotas(status?: string, limit = 20, offset = 0) {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  if (status) params.set("status", status);
  return useQuery({
    queryKey: ["notas", status, limit, offset],
    queryFn: () => api.get<PagedResponse<NotaFiscal>>(`/fiscal/notas?${params}`),
  });
}

export function useNotasSummary() {
  return useQuery({
    queryKey: ["notas-summary"],
    queryFn: () => api.get<NotasSummary>("/fiscal/notas-summary"),
  });
}
