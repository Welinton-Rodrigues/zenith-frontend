import { useState } from "react";
import { Download, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  useDashboardSummary,
  useMargemPorCategoria,
  useVendasPorPeriodo,
} from "@/hooks/useDashboard";

const fmt = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function RelatoriosPage() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { data: summary } = useDashboardSummary();
  const { data: margemData } = useMargemPorCategoria();
  const { data: vendasData } = useVendasPorPeriodo(startDate || undefined, endDate || undefined);

  const salesData = vendasData ?? [];
  const marginData = margemData ?? [];

  const handleExport = () => {
    if (salesData.length === 0 && marginData.length === 0) return;

    const linhas: string[] = ["Relatório de Vendas\n"];

    linhas.push("Vendas por Período");
    linhas.push("Mês,Faturamento");
    salesData.forEach((r) => linhas.push(`${r.month},${r.vendas}`));

    linhas.push("\nMargem por Categoria");
    linhas.push("Categoria,Margem (%)");
    marginData.forEach((r) => linhas.push(`${r.category},${r.margem}`));

    const blob = new Blob([linhas.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `relatorio-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="page-header">Relatórios</h1>
          <p className="page-subheader">Análises e relatórios detalhados</p>
        </div>
        <Button variant="outline" onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" />Exportar CSV
        </Button>
      </div>

      {/* Filtro de período */}
      <div className="stat-card">
        <div className="flex items-center gap-3 flex-wrap">
          <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
          <span className="text-sm text-muted-foreground">Período:</span>
          <Input
            type="date"
            className="w-auto"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <span className="text-sm text-muted-foreground">até</span>
          <Input
            type="date"
            className="w-auto"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
          {(startDate || endDate) && (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs h-7"
              onClick={() => { setStartDate(""); setEndDate(""); }}
            >
              Limpar
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Vendas por período — dados reais */}
        <div className="stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-1">Faturamento por Mês</h3>
          <p className="text-xs text-muted-foreground mb-4">
            {startDate || endDate ? "Período filtrado" : "Últimos 12 meses"}
          </p>
          {salesData.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-10">
              Nenhuma venda no período
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,20%,90%)" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(215,15%,47%)" />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(215,15%,47%)"
                  tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: "1px solid hsl(214,20%,90%)" }}
                  formatter={(v: number) => [fmt(v), "Faturamento"]}
                />
                <Bar dataKey="vendas" name="Faturamento" fill="hsl(217,91%,50%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Margem por categoria — dados reais do banco */}
        <div className="stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-1">Margem de Lucro por Categoria</h3>
          <p className="text-xs text-muted-foreground mb-4">
            Calculada como (preço venda − custo) / preço venda
          </p>
          {marginData.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-10">
              Sem dados de produtos
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={marginData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,20%,90%)" />
                <XAxis type="number" tick={{ fontSize: 12 }} stroke="hsl(215,15%,47%)"
                  tickFormatter={(v) => `${v}%`} domain={[0, 100]} />
                <YAxis type="category" dataKey="category" tick={{ fontSize: 12 }}
                  stroke="hsl(215,15%,47%)" width={90} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: "1px solid hsl(214,20%,90%)" }}
                  formatter={(v: number) => [`${v}%`, "Margem"]}
                />
                <Bar dataKey="margem" fill="hsl(142,71%,45%)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="stat-card text-center">
          <p className="text-xs text-muted-foreground">Vendas Hoje</p>
          <p className="text-xl font-bold text-foreground">{summary?.vendasHoje ?? "—"}</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-xs text-muted-foreground">Faturamento Hoje</p>
          <p className="text-xl font-bold text-foreground">{fmt(summary?.faturamentoHoje ?? 0)}</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-xs text-muted-foreground">Ticket Médio</p>
          <p className="text-xl font-bold text-foreground">{fmt(summary?.ticketMedio ?? 0)}</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-xs text-muted-foreground">Produtos em Falta</p>
          <p className="text-xl font-bold text-destructive">{summary?.produtosEmFalta ?? "—"}</p>
        </div>
      </div>
    </div>
  );
}
