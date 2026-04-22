import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface FinalizarVendaPayload {
  clienteId?: number;
  items: { produtoId: number; size: string; color: string; qtd: number; priceUnit: number }[];
  desconto?: number;
  metodoPagamento: "DINHEIRO" | "CARTAO" | "PIX";
}

export interface VendaResponse {
  vendaId: number;
  numero: string;
  status: string;
  total: number;
  timestamp: string;
}

export function useFinalizarVenda() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: FinalizarVendaPayload) =>
      api.post<VendaResponse>("/vendas/finalizar", body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["estoque"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["produtos-pdv"] });
    },
  });
}
