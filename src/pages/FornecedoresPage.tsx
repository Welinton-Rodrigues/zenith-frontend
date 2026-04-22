import { useState } from "react";
import { Plus, Search, Phone, Mail, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useFornecedores, useCreateFornecedor, useUpdateFornecedor, FornecedorPayload, Fornecedor } from "@/hooks/useFornecedores";

const EMPTY: FornecedorPayload = { name: "", contact: "", phone: "", email: "" };

export default function FornecedoresPage() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useFornecedores(search || undefined);
  const fornecedores = data?.items ?? [];

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Fornecedor | null>(null);
  const [form, setForm] = useState<FornecedorPayload>(EMPTY);

  const createFornecedor = useCreateFornecedor();
  const updateFornecedor = useUpdateFornecedor();

  function openCreate() {
    setEditing(null);
    setForm(EMPTY);
    setOpen(true);
  }

  function openEdit(s: Fornecedor) {
    setEditing(s);
    setForm({ name: s.name, contact: s.contact, phone: s.phone ?? "", email: s.email });
    setOpen(true);
  }

  function handleClose() {
    setOpen(false);
    setEditing(null);
    setForm(EMPTY);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload: FornecedorPayload = { ...form, phone: form.phone || undefined };
    if (editing) {
      updateFornecedor.mutate({ id: editing.id, body: payload }, { onSuccess: handleClose });
    } else {
      createFornecedor.mutate(payload, { onSuccess: handleClose });
    }
  }

  const isPending = createFornecedor.isPending || updateFornecedor.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="page-header">Fornecedores</h1>
          <p className="page-subheader">Gerencie seus fornecedores</p>
        </div>
        <Button onClick={openCreate}><Plus className="h-4 w-4 mr-2" />Novo Fornecedor</Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Buscar fornecedor..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {fornecedores.map((s) => (
            <div
              key={s.id}
              className="stat-card cursor-pointer hover:ring-1 hover:ring-primary/30 transition-all"
              onClick={() => openEdit(s)}
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-foreground">{s.name}</h3>
                  <p className="text-sm text-muted-foreground">{s.contact}</p>
                </div>
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                  {s.name.substring(0, 2).toUpperCase()}
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
                <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{s.phone}</span>
                <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{s.email}</span>
              </div>
              <div className="flex gap-6 mt-3 pt-3 border-t border-border">
                <div>
                  <p className="text-xs text-muted-foreground">Pedidos</p>
                  <p className="text-sm font-semibold text-foreground">{s.totalOrders}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total</p>
                  <p className="text-sm font-semibold text-foreground">R$ {(s.totalSpent ?? 0).toLocaleString("pt-BR")}</p>
                </div>
              </div>
            </div>
          ))}
          {fornecedores.length === 0 && (
            <p className="text-sm text-muted-foreground col-span-2 text-center py-10">Nenhum fornecedor encontrado</p>
          )}
        </div>
      )}

      <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Editar Fornecedor" : "Novo Fornecedor"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Nome *</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contact">Contato *</Label>
              <Input
                id="contact"
                value={form.contact}
                onChange={(e) => setForm((f) => ({ ...f, contact: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">E-mail *</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Telefone</Label>
              <Input
                id="phone"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleClose}>Cancelar</Button>
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {editing ? "Salvar" : "Criar"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
