import { useState } from "react";
import { Search, AlertTriangle, ArrowDown, ArrowUp, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useEstoque, useEstoqueMovimentos } from "@/hooks/useEstoque";

const statusConfig = {
  ok: { label: "Normal", className: "bg-success/10 text-success border-success/20" },
  low: { label: "Baixo", className: "bg-warning/10 text-warning border-warning/20" },
  out: { label: "Esgotado", className: "bg-destructive/10 text-destructive border-destructive/20" },
};

export default function EstoquePage() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useEstoque(search || undefined);
  const { data: movData } = useEstoqueMovimentos();
  const itens = data?.items ?? [];
  const movimentos = movData?.items ?? [];
  const lowCount = itens.filter((s) => s.status === "low" || s.status === "out").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-header">Estoque</h1>
        <p className="page-subheader">Controle de estoque por produto, tamanho e cor</p>
      </div>

      {lowCount > 0 && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-warning/5 border border-warning/20">
          <AlertTriangle className="h-5 w-5 text-warning shrink-0" />
          <p className="text-sm text-foreground">
            <span className="font-semibold">{lowCount} itens</span> com estoque baixo ou esgotado
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar no estoque..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="stat-card overflow-x-auto">
            {isLoading ? (
              <div className="flex justify-center py-10">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left">
                    <th className="pb-3 font-medium text-muted-foreground">Produto</th>
                    <th className="pb-3 font-medium text-muted-foreground">Tam.</th>
                    <th className="pb-3 font-medium text-muted-foreground">Cor</th>
                    <th className="pb-3 font-medium text-muted-foreground">Qtd.</th>
                    <th className="pb-3 font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {itens.map((item) => {
                    const st = statusConfig[item.status];
                    return (
                      <tr key={item.id} className="border-b border-border/50 last:border-0">
                        <td className="py-3">
                          <p className="font-medium text-foreground">{item.name}</p>
                          <p className="text-xs text-muted-foreground">{item.sku}</p>
                        </td>
                        <td className="py-3 text-muted-foreground">{item.size}</td>
                        <td className="py-3 text-muted-foreground">{item.color}</td>
                        <td className="py-3 font-medium text-foreground">{item.qty}</td>
                        <td className="py-3">
                          <Badge variant="outline" className={st.className}>{st.label}</Badge>
                        </td>
                      </tr>
                    );
                  })}
                  {itens.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-muted-foreground">
                        Nenhum item encontrado
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-4">Movimentações Recentes</h3>
          <div className="space-y-3">
            {movimentos.map((m) => (
              <div key={m.id} className="flex items-start gap-3 p-2 rounded-lg bg-background">
                {m.tipo === "entrada" ? (
                  <div className="h-7 w-7 rounded-full bg-success/10 flex items-center justify-center shrink-0">
                    <ArrowDown className="h-3.5 w-3.5 text-success" />
                  </div>
                ) : (
                  <div className="h-7 w-7 rounded-full bg-destructive/10 flex items-center justify-center shrink-0">
                    <ArrowUp className="h-3.5 w-3.5 text-destructive" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{m.product}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(m.date).toLocaleDateString("pt-BR")} · {m.qty} un.
                  </p>
                </div>
              </div>
            ))}
            {movimentos.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">Sem movimentações</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
