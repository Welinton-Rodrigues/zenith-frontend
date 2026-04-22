import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, Tag, AlertTriangle } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";
import { useDashboardSummary, useVendasPorMes, useTopProdutos } from "@/hooks/useDashboard";

const COLORS = [
  "hsl(217,91%,50%)",
  "hsl(142,71%,45%)",
  "hsl(38,92%,50%)",
  "hsl(280,65%,60%)",
  "hsl(340,75%,55%)",
];

const fmt = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function DashboardPage() {
  const { data: summary } = useDashboardSummary();
  const { data: vendasMes } = useVendasPorMes();
  const { data: topProdutos } = useTopProdutos();

  const stats = [
    { title: "Faturamento Hoje", value: fmt(summary?.faturamentoHoje ?? 0), icon: DollarSign, up: true },
    { title: "Vendas Hoje", value: String(summary?.vendasHoje ?? 0), icon: ShoppingCart, up: true },
    { title: "Ticket Médio", value: fmt(summary?.ticketMedio ?? 0), icon: Tag, up: true },
    { title: "Produtos em Falta", value: String(summary?.produtosEmFalta ?? 0), icon: AlertTriangle, up: false },
  ];

  const salesData = vendasMes ?? [];
  const topData = topProdutos ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-header">Dashboard</h1>
        <p className="page-subheader">Resumo geral da sua loja</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.title} className="stat-card">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">{stat.title}</span>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <div className="flex items-center gap-1 mt-1">
              {stat.up ? (
                <TrendingUp className="h-3.5 w-3.5 text-success" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5 text-destructive" />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="stat-card lg:col-span-2">
          <h3 className="text-sm font-semibold text-foreground mb-4">Vendas por Mês</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,20%,90%)" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(215,15%,47%)" />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(215,15%,47%)" />
              <Tooltip
                formatter={(v: number) => [`R$ ${v.toLocaleString("pt-BR")}`, "Vendas"]}
                contentStyle={{ borderRadius: 8, border: "1px solid hsl(214,20%,90%)" }}
              />
              <Bar dataKey="vendas" fill="hsl(217,91%,50%)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-4">Mais Vendidos</h3>
          {topData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={topData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75} innerRadius={40}>
                    {topData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {topData.slice(0, 3).map((p, i) => (
                  <div key={p.name} className="flex items-center gap-2 text-xs">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                    <span className="text-muted-foreground flex-1">{p.name}</span>
                    <span className="font-medium text-foreground">{p.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">Sem vendas registradas</p>
          )}
        </div>
      </div>
    </div>
  );
}
