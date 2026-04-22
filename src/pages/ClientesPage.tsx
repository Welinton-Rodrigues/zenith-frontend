import { useState } from "react";
import { Plus, Search, UserCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useClientes, useCreateCliente, useUpdateCliente, ClientePayload, Cliente } from "@/hooks/useClientes";

const EMPTY: ClientePayload = { name: "", cpf: "", phone: "", email: "" };

export default function ClientesPage() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useClientes(search || undefined);
  const clientes = data?.items ?? [];

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Cliente | null>(null);
  const [form, setForm] = useState<ClientePayload>(EMPTY);

  const createCliente = useCreateCliente();
  const updateCliente = useUpdateCliente();

  function openCreate() {
    setEditing(null);
    setForm(EMPTY);
    setOpen(true);
  }

  function openEdit(c: Cliente) {
    setEditing(c);
    setForm({ name: c.name, cpf: c.cpf, phone: c.phone ?? "", email: c.email });
    setOpen(true);
  }

  function handleClose() {
    setOpen(false);
    setEditing(null);
    setForm(EMPTY);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload: ClientePayload = { ...form, phone: form.phone || undefined };
    if (editing) {
      updateCliente.mutate({ id: editing.id, body: payload }, { onSuccess: handleClose });
    } else {
      createCliente.mutate(payload, { onSuccess: handleClose });
    }
  }

  const isPending = createCliente.isPending || updateCliente.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="page-header">Clientes</h1>
          <p className="page-subheader">Base de clientes cadastrados</p>
        </div>
        <Button onClick={openCreate}><Plus className="h-4 w-4 mr-2" />Novo Cliente</Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar cliente..."
          className="pl-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {clientes.map((c) => (
            <div
              key={c.id}
              className="stat-card cursor-pointer hover:ring-1 hover:ring-primary/30 transition-all"
              onClick={() => openEdit(c)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                  {c.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                {c.recurring && (
                  <Badge variant="outline" className="bg-success/10 text-success border-success/20 text-[10px]">
                    <UserCheck className="h-3 w-3 mr-1" />Recorrente
                  </Badge>
                )}
              </div>
              <h3 className="font-semibold text-foreground">{c.name}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{c.cpf}</p>
              <p className="text-xs text-muted-foreground">{c.phone} · {c.email}</p>
              <div className="flex gap-4 mt-3 pt-3 border-t border-border">
                <div>
                  <p className="text-xs text-muted-foreground">Compras</p>
                  <p className="text-sm font-semibold text-foreground">{c.purchases}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total gasto</p>
                  <p className="text-sm font-semibold text-foreground">
                    R$ {(c.totalSpent ?? 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </p>
                </div>
              </div>
            </div>
          ))}
          {clientes.length === 0 && (
            <p className="text-sm text-muted-foreground col-span-3 text-center py-10">
              Nenhum cliente encontrado
            </p>
          )}
        </div>
      )}

      <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Editar Cliente" : "Novo Cliente"}</DialogTitle>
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
              <Label htmlFor="cpf">CPF *</Label>
              <Input
                id="cpf"
                value={form.cpf}
                onChange={(e) => setForm((f) => ({ ...f, cpf: e.target.value }))}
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
