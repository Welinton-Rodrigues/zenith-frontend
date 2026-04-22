import { useState } from "react";
import { DollarSign, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Loader2, Plus, AlertTriangle } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import {
  useFinanceiroResumo, useFluxoCaixa, useContasPagar, useContasReceber,
  usePagarConta, useReceberConta, useCreateContaPagar,
  CategoriaContaPagar, ContaPagarPayload,
} from "@/hooks/useFinanceiro";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";

const fmt = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const CATEGORIAS: { value: CategoriaContaPagar; label: string }[] = [
  { value: "ALUGUEL",    label: "Aluguel" },
  { value: "FORNECEDOR", label: "Fornecedor" },
  { value: "SALARIO",    label: "Salário" },
  { value: "SERVICOS",   label: "Serviços" },
  { value: "OUTROS",     label: "Outros" },
];

const CATEGORIA_COLORS: Record<CategoriaContaPagar, string> = {
  ALUGUEL:    "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  FORNECEDOR: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  SALARIO:    "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  SERVICOS:   "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400",
  OUTROS:     "bg-secondary text-secondary-foreground",
};

const isVencida = (due: string, status: string) =>
  status === "PENDENTE" && new Date(due) < new Date(new Date().toDateString());

export default function FinanceiroPage() {
  const { data: resumo } = useFinanceiroResumo();
  const { data: fluxoData } = useFluxoCaixa();
  const { data: pagarData } = useContasPagar();
  const { data: receberData } = useContasReceber();
  const pagarConta = usePagarConta();
  const receberConta = useReceberConta();
  const createContaPagar = useCreateContaPagar();

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ContaPagarPayload>({
    desc: "", value: 0, due: "", categoria: "OUTROS",
  });

  const cashFlowData = fluxoData ?? [];
  const contasPagar = pagarData?.items ?? [];
  const contasReceber = receberData?.items ?? [];

  const lucro = (resumo?.receitas ?? 0) - (resumo?.despesas ?? 0);
  const margem = resumo?.receitas ? ((lucro / resumo.receitas) * 100).toFixed(1) : "0.0";

  const handleSubmit = () => {
    if (!form.desc || !form.value || !form.due) {
      toast.error("Preencha todos os campos");
      return;
    }
    createContaPagar.mutate(form, {
      onSuccess: () => {
        toast.success("Despesa criada com sucesso!");
        setModalOpen(false);
        setForm({ desc: "", value: 0, due: "", categoria: "OUTROS" });
      },
      onError: (err) => toast.error(err.message ?? "Erro ao criar despesa"),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-header">Financeiro</h1>
        <p className="page-subheader">Visão geral financeira</p>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <TrendingUp className="h-4 w-4" />Receitas (mês)
          </div>
          <p className="text-2xl font-bold text-foreground">{fmt(resumo?.receitas ?? 0)}</p>
          <span className="text-xs text-success">Mês atual</span>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <TrendingDown className="h-4 w-4" />Despesas (mês)
          </div>
          <p className="text-2xl font-bold text-foreground">{fmt(resumo?.despesas ?? 0)}</p>
          <span className="text-xs text-destructive">Mês atual</span>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <DollarSign className="h-4 w-4" />Lucro Líquido
          </div>
          <p className="text-2xl font-bold text-success">{fmt(lucro)}</p>
          <span className="text-xs text-success">Margem {margem}%</span>
        </div>
      </div>

      {/* Gráfico */}
      <div className="stat-card">
        <h3 className="text-sm font-semibold text-foreground mb-4">Receitas x Despesas</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={cashFlowData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(214,20%,90%)" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(215,15%,47%)" />
            <YAxis tick={{ fontSize: 12 }} stroke="hsl(215,15%,47%)" />
            <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid hsl(214,20%,90%)" }} />
            <Legend />
            <Bar dataKey="receitas" name="Receitas" fill="hsl(142,71%,45%)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="despesas" name="Despesas" fill="hsl(0,72%,51%)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Contas a Pagar */}
        <div className="stat-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">Contas a Pagar</h3>
            <Button size="sm" className="h-7 gap-1 text-xs" onClick={() => setModalOpen(true)}>
              <Plus className="h-3 w-3" /> Nova Despesa
            </Button>
          </div>
          <div className="space-y-2">
            {contasPagar.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">Sem contas a pagar</p>
            )}
            {contasPagar.map((c) => {
              const vencida = isVencida(c.due, c.status);
              return (
                <div
                  key={c.id}
                  className={[
                    "flex items-center gap-3 p-2 rounded-lg",
                    vencida ? "bg-destructive/5 border border-destructive/20" : "bg-background",
                  ].join(" ")}
                >
                  {vencida
                    ? <AlertTriangle className="h-4 w-4 text-destructive shrink-0" />
                    : <ArrowUpRight className="h-4 w-4 text-destructive shrink-0" />
                  }
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{c.desc}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${CATEGORIA_COLORS[c.categoria ?? "OUTROS"]}`}>
                        {CATEGORIAS.find((cat) => cat.value === c.categoria)?.label ?? "Outros"}
                      </span>
                      <span className={`text-[10px] ${vencida ? "text-destructive font-medium" : "text-muted-foreground"}`}>
                        Venc. {new Date(c.due + "T00:00:00").toLocaleDateString("pt-BR")}
                        {vencida && " · Vencida"}
                      </span>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-foreground shrink-0">{fmt(c.value)}</span>
                  {c.status === "PENDENTE" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-[10px] h-6 px-2 shrink-0"
                      disabled={pagarConta.isPending}
                      onClick={() => pagarConta.mutate(c.id)}
                    >
                      Pagar
                    </Button>
                  ) : (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-success/10 text-success shrink-0">pago</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Contas a Receber */}
        <div className="stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-4">Contas a Receber</h3>
          <div className="space-y-2">
            {contasReceber.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">Sem contas a receber</p>
            )}
            {contasReceber.map((c) => (
              <div key={c.id} className="flex items-center gap-3 p-2 rounded-lg bg-background">
                <ArrowDownRight className="h-4 w-4 text-success shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{c.desc}</p>
                  <p className="text-xs text-muted-foreground">
                    Venc. {new Date(c.due + "T00:00:00").toLocaleDateString("pt-BR")}
                  </p>
                </div>
                <span className="text-sm font-semibold text-foreground shrink-0">{fmt(c.value)}</span>
                {c.status === "PENDENTE" ? (
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-[10px] h-6 px-2 shrink-0"
                    disabled={receberConta.isPending}
                    onClick={() => receberConta.mutate(c.id)}
                  >
                    Receber
                  </Button>
                ) : (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-success/10 text-success shrink-0">recebido</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Nova Despesa */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Nova Despesa</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Descrição</label>
              <Input
                placeholder="Ex: Aluguel do mês"
                value={form.desc}
                onChange={(e) => setForm({ ...form, desc: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Valor (R$)</label>
              <Input
                type="number"
                min="0"
                step="0.01"
                placeholder="0,00"
                value={form.value || ""}
                onChange={(e) => setForm({ ...form, value: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Vencimento</label>
              <Input
                type="date"
                value={form.due}
                onChange={(e) => setForm({ ...form, due: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Categoria</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIAS.map((cat) => (
                  <button
                    key={cat.value}
                    onClick={() => setForm({ ...form, categoria: cat.value })}
                    className={[
                      "px-3 py-1.5 rounded-md border text-sm font-medium transition-all",
                      form.categoria === cat.value
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border hover:border-primary/60",
                    ].join(" ")}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
            <Button
              className="w-full"
              disabled={createContaPagar.isPending}
              onClick={handleSubmit}
            >
              {createContaPagar.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Criar Despesa
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
