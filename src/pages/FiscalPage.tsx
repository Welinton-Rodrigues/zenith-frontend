import { FileText, CheckCircle, Clock, AlertCircle, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNotas, useNotasSummary } from "@/hooks/useFiscal";

const statusMap = {
  AUTORIZADA: { icon: CheckCircle, label: "Autorizada", className: "bg-success/10 text-success border-success/20" },
  PENDENTE: { icon: Clock, label: "Pendente", className: "bg-warning/10 text-warning border-warning/20" },
  REJEITADA: { icon: AlertCircle, label: "Rejeitada", className: "bg-destructive/10 text-destructive border-destructive/20" },
};

export default function FiscalPage() {
  const { data: notasData, isLoading } = useNotas();
  const { data: summary } = useNotasSummary();
  const notas = notasData?.items ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="page-header">Fiscal</h1>
          <p className="page-subheader">Emissão e histórico de notas fiscais</p>
        </div>
        <Button>
          <FileText className="h-4 w-4 mr-2" />Emitir NFC-e
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card">
          <p className="text-sm text-muted-foreground">Autorizadas</p>
          <p className="text-2xl font-bold text-success">{summary?.autorizadas ?? 0}</p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-muted-foreground">Pendentes</p>
          <p className="text-2xl font-bold text-warning">{summary?.pendentes ?? 0}</p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-muted-foreground">Rejeitadas</p>
          <p className="text-2xl font-bold text-destructive">{summary?.rejeitadas ?? 0}</p>
        </div>
      </div>

      <div className="stat-card overflow-x-auto">
        <h3 className="text-sm font-semibold text-foreground mb-4">Histórico de Notas</h3>
        {isLoading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="pb-3 font-medium text-muted-foreground">Número</th>
                <th className="pb-3 font-medium text-muted-foreground">Cliente</th>
                <th className="pb-3 font-medium text-muted-foreground">Valor</th>
                <th className="pb-3 font-medium text-muted-foreground">Data</th>
                <th className="pb-3 font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {notas.map((n) => {
                const st = statusMap[n.status];
                return (
                  <tr key={n.id} className="border-b border-border/50 last:border-0">
                    <td className="py-3 font-mono text-xs text-foreground">{n.numero}</td>
                    <td className="py-3 text-muted-foreground">{n.cliente?.name ?? "—"}</td>
                    <td className="py-3 font-medium text-foreground">R$ {n.valor.toFixed(2)}</td>
                    <td className="py-3 text-muted-foreground">
                      {new Date(n.data).toLocaleDateString("pt-BR")}
                    </td>
                    <td className="py-3">
                      <Badge variant="outline" className={st.className}>
                        <st.icon className="h-3 w-3 mr-1" />{st.label}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
              {notas.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-muted-foreground">
                    Nenhuma nota encontrada
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
