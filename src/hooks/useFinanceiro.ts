import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { PagedResponse } from "./useProdutos";

export type CategoriaContaPagar = "ALUGUEL" | "FORNECEDOR" | "SALARIO" | "SERVICOS" | "OUTROS";

export interface ContaPagar {
  id: number;
  desc: string;
  value: number;
  due: string;
  status: "PENDENTE" | "PAGO";
  categoria: CategoriaContaPagar;
  dataPagamento?: string;
}

export interface ContaPagarPayload {
  desc: string;
  value: number;
  due: string;
  categoria: CategoriaContaPagar;
}

export interface ContaReceber {
  id: number;
  desc: string;
  value: number;
  due: string;
  status: "PENDENTE" | "RECEBIDO";
  dataRecebimento?: string;
}

export interface FluxoCaixaItem { month: string; receitas: number; despesas: number }

export interface FinanceiroResumo { receitas: number; despesas: number }

export function useFinanceiroResumo() {
  return useQuery({
    queryKey: ["financeiro", "resumo"],
    queryFn: () => api.get<FinanceiroResumo>("/financeiro/resumo"),
  });
}

export function useFluxoCaixa() {
  return useQuery({
    queryKey: ["financeiro", "fluxo-caixa"],
    queryFn: () => api.get<FluxoCaixaItem[]>("/financeiro/fluxo-caixa"),
  });
}

export function useContasPagar(status?: string, limit = 20, offset = 0) {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  if (status) params.set("status", status);
  return useQuery({
    queryKey: ["contas-pagar", status, limit, offset],
    queryFn: () => api.get<PagedResponse<ContaPagar>>(`/financeiro/contas-pagar?${params}`),
  });
}

export function useContasReceber(status?: string, limit = 20, offset = 0) {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  if (status) params.set("status", status);
  return useQuery({
    queryKey: ["contas-receber", status, limit, offset],
    queryFn: () => api.get<PagedResponse<ContaReceber>>(`/financeiro/contas-receber?${params}`),
  });
}

export function useCreateContaPagar() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ContaPagarPayload) => api.post<ContaPagar>("/financeiro/contas-pagar", body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["contas-pagar"] });
      qc.invalidateQueries({ queryKey: ["financeiro"] });
    },
  });
}

export function usePagarConta() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.patch(`/financeiro/contas-pagar/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["contas-pagar"] });
      qc.invalidateQueries({ queryKey: ["financeiro"] });
    },
  });
}

export function useReceberConta() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.patch(`/financeiro/contas-receber/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["contas-receber"] });
      qc.invalidateQueries({ queryKey: ["financeiro"] });
    },
  });
}
