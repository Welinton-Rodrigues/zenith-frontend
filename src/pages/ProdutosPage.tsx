import { useState } from "react";
import { Plus, Search, Edit, Image, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useProdutos, useCreateProduto, useUpdateProduto, ProdutoPayload, Produto } from "@/hooks/useProdutos";

const EMPTY: ProdutoPayload = {
  name: "", category: "", brand: "", sku: "", barcode: "",
  costPrice: 0, sellPrice: 0, sizes: [], colors: [],
};

export default function ProdutosPage() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useProdutos(search || undefined);
  const produtos = data?.items ?? [];

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Produto | null>(null);
  const [form, setForm] = useState<ProdutoPayload>(EMPTY);
  const [sizeInput, setSizeInput] = useState("");
  const [colorInput, setColorInput] = useState("");

  const createProduto = useCreateProduto();
  const updateProduto = useUpdateProduto();

  function openCreate() {
    setEditing(null);
    setForm(EMPTY);
    setSizeInput("");
    setColorInput("");
    setOpen(true);
  }

  function openEdit(p: Produto) {
    setEditing(p);
    setForm({
      name: p.name, category: p.category, brand: p.brand, sku: p.sku,
      barcode: p.barcode ?? "", costPrice: p.costPrice, sellPrice: p.sellPrice,
      sizes: [...p.sizes], colors: [...p.colors],
    });
    setSizeInput("");
    setColorInput("");
    setOpen(true);
  }

  function handleClose() {
    setOpen(false);
    setEditing(null);
    setForm(EMPTY);
    setSizeInput("");
    setColorInput("");
  }

  function addTag(field: "sizes" | "colors", value: string, setter: (v: string) => void) {
    const trimmed = value.trim().toUpperCase();
    if (!trimmed) return;
    setForm((f) => ({ ...f, [field]: f[field].includes(trimmed) ? f[field] : [...f[field], trimmed] }));
    setter("");
  }

  function removeTag(field: "sizes" | "colors", value: string) {
    setForm((f) => ({ ...f, [field]: f[field].filter((x) => x !== value) }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload: ProdutoPayload = { ...form, barcode: form.barcode || undefined };
    if (editing) {
      updateProduto.mutate({ id: editing.id, body: payload }, { onSuccess: handleClose });
    } else {
      createProduto.mutate(payload, { onSuccess: handleClose });
    }
  }

  const isPending = createProduto.isPending || updateProduto.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="page-header">Produtos / Catálogo</h1>
          <p className="page-subheader">Gerencie seus produtos</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Novo Produto
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar produto..."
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
                <th className="pb-3 font-medium text-muted-foreground">Categoria</th>
                <th className="pb-3 font-medium text-muted-foreground">SKU</th>
                <th className="pb-3 font-medium text-muted-foreground">Custo</th>
                <th className="pb-3 font-medium text-muted-foreground">Venda</th>
                <th className="pb-3 font-medium text-muted-foreground">Variações</th>
                <th className="pb-3 font-medium text-muted-foreground"></th>
              </tr>
            </thead>
            <tbody>
              {produtos.map((p) => (
                <tr key={p.id} className="border-b border-border/50 last:border-0">
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center">
                        <Image className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{p.name}</p>
                        <p className="text-xs text-muted-foreground">{p.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 text-muted-foreground">{p.category}</td>
                  <td className="py-3 font-mono text-xs text-muted-foreground">{p.sku}</td>
                  <td className="py-3 text-muted-foreground">R$ {p.costPrice.toFixed(2)}</td>
                  <td className="py-3 font-medium text-foreground">R$ {p.sellPrice.toFixed(2)}</td>
                  <td className="py-3">
                    <div className="flex gap-1 flex-wrap">
                      {p.sizes.slice(0, 3).map((s) => (
                        <Badge key={s} variant="secondary" className="text-[10px]">{s}</Badge>
                      ))}
                      {p.sizes.length > 3 && (
                        <Badge variant="secondary" className="text-[10px]">+{p.sizes.length - 3}</Badge>
                      )}
                    </div>
                  </td>
                  <td className="py-3">
                    <Button variant="ghost" size="sm" onClick={() => openEdit(p)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
              {produtos.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-muted-foreground">
                    Nenhum produto encontrado
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); }}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Editar Produto" : "Novo Produto"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="p-name">Nome *</Label>
                <Input id="p-name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-category">Categoria *</Label>
                <Input id="p-category" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-brand">Marca *</Label>
                <Input id="p-brand" value={form.brand} onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-sku">SKU *</Label>
                <Input id="p-sku" value={form.sku} onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-barcode">Código de barras</Label>
                <Input id="p-barcode" value={form.barcode} onChange={(e) => setForm((f) => ({ ...f, barcode: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-cost">Preço de custo *</Label>
                <Input
                  id="p-cost"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={form.costPrice}
                  onChange={(e) => setForm((f) => ({ ...f, costPrice: parseFloat(e.target.value) || 0 }))}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-sell">Preço de venda *</Label>
                <Input
                  id="p-sell"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={form.sellPrice}
                  onChange={(e) => setForm((f) => ({ ...f, sellPrice: parseFloat(e.target.value) || 0 }))}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Tamanhos * (ex: P, M, G, 38)</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Adicionar tamanho"
                  value={sizeInput}
                  onChange={(e) => setSizeInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag("sizes", sizeInput, setSizeInput); } }}
                />
                <Button type="button" variant="outline" onClick={() => addTag("sizes", sizeInput, setSizeInput)}>Add</Button>
              </div>
              <div className="flex gap-1 flex-wrap mt-1">
                {form.sizes.map((s) => (
                  <Badge key={s} variant="secondary" className="gap-1 text-xs">
                    {s}
                    <X className="h-3 w-3 cursor-pointer" onClick={() => removeTag("sizes", s)} />
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Cores * (ex: PRETO, BRANCO)</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Adicionar cor"
                  value={colorInput}
                  onChange={(e) => setColorInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag("colors", colorInput, setColorInput); } }}
                />
                <Button type="button" variant="outline" onClick={() => addTag("colors", colorInput, setColorInput)}>Add</Button>
              </div>
              <div className="flex gap-1 flex-wrap mt-1">
                {form.colors.map((c) => (
                  <Badge key={c} variant="secondary" className="gap-1 text-xs">
                    {c}
                    <X className="h-3 w-3 cursor-pointer" onClick={() => removeTag("colors", c)} />
                  </Badge>
                ))}
              </div>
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
