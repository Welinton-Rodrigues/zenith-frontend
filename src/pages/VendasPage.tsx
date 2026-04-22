import { useState } from "react";
import { Search, Plus, Minus, Trash2, CreditCard, Banknote, QrCode, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useProdutosPdv } from "@/hooks/useProdutos";
import type { PdvProduto } from "@/hooks/useProdutos";
import { useFinalizarVenda, FinalizarVendaPayload } from "@/hooks/useVendas";
import { toast } from "sonner";

type Pagamento = "DINHEIRO" | "CARTAO" | "PIX";

interface CartItem {
  id: number;
  name: string;
  sku: string;
  price: number;
  size: string;
  color: string;
  qty: number;
}

export default function VendasPage() {
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [pagamento, setPagamento] = useState<Pagamento>("DINHEIRO");

  // Modal de seleção de variante
  const [selectedProduto, setSelectedProduto] = useState<PdvProduto | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedQty, setSelectedQty] = useState(1);

  const { data, isLoading } = useProdutosPdv(search || undefined);
  const produtos = data?.items ?? [];
  const finalizarVenda = useFinalizarVenda();

  const sizeQty = (p: PdvProduto, size: string) =>
    p.estoque.filter((e) => e.size === size).reduce((sum, e) => sum + e.qty, 0);

  const varianteQty = (p: PdvProduto, size: string, color: string) =>
    p.estoque.find((e) => e.size === size && e.color === color)?.qty ?? 0;

  const totalEstoque = (p: PdvProduto) =>
    p.estoque.reduce((sum, e) => sum + e.qty, 0);

  // Cores disponíveis para o tamanho selecionado com estoque > 0
  const coresDisponiveis = (p: PdvProduto, size: string) =>
    p.colors.filter((c) => varianteQty(p, size, c) > 0);

  const openModal = (p: PdvProduto) => {
    const firstSizeWithStock = p.sizes.find((s) => sizeQty(p, s) > 0);
    if (!firstSizeWithStock) return;
    const firstColorWithStock = p.colors.find((c) => varianteQty(p, firstSizeWithStock, c) > 0) ?? "";
    setSelectedProduto(p);
    setSelectedSize(firstSizeWithStock);
    setSelectedColor(firstColorWithStock);
    setSelectedQty(1);
  };

  const closeModal = () => {
    setSelectedProduto(null);
    setSelectedSize("");
    setSelectedColor("");
    setSelectedQty(1);
  };

  const handleSizeSelect = (size: string) => {
    setSelectedSize(size);
    const firstColor = coresDisponiveis(selectedProduto!, size)[0] ?? "";
    setSelectedColor(firstColor);
    setSelectedQty(1);
  };

  const handleAddToCart = () => {
    if (!selectedProduto || !selectedSize || !selectedColor) return;
    const key = `${selectedProduto.id}-${selectedSize}-${selectedColor}`;
    const existing = cart.find((c) => c.id === selectedProduto.id && c.size === selectedSize && c.color === selectedColor);
    if (existing) {
      setCart(cart.map((c) =>
        c.id === selectedProduto.id && c.size === selectedSize && c.color === selectedColor
          ? { ...c, qty: c.qty + selectedQty }
          : c
      ));
    } else {
      setCart([...cart, {
        id: selectedProduto.id,
        name: selectedProduto.name,
        sku: selectedProduto.sku,
        price: selectedProduto.sellPrice,
        size: selectedSize,
        color: selectedColor,
        qty: selectedQty,
      }]);
    }
    toast.success(`${selectedProduto.name} (${selectedSize} / ${selectedColor}) adicionado`);
    closeModal();
  };

  const updateQty = (idx: number, delta: number) => {
    setCart(cart.map((c, i) => (i === idx ? { ...c, qty: Math.max(1, c.qty + delta) } : c)));
  };

  const removeItem = (idx: number) => setCart(cart.filter((_, i) => i !== idx));

  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const total = Math.max(0, subtotal - discount);

  const handleFinalizar = () => {
    const payload: FinalizarVendaPayload = {
      items: cart.map((c) => ({
        produtoId: c.id, size: c.size, color: c.color, qtd: c.qty, priceUnit: c.price,
      })),
      desconto: discount,
      metodoPagamento: pagamento,
    };

    finalizarVenda.mutate(payload, {
      onSuccess: (data) => {
        toast.success(`Venda ${data.numero} finalizada com sucesso!`);
        setCart([]);
        setDiscount(0);
      },
      onError: (err) => {
        toast.error(err.message ?? "Erro ao finalizar venda");
      },
    });
  };

  // Modal qty disponível para a variante selecionada
  const modalMaxQty = selectedProduto && selectedSize && selectedColor
    ? varianteQty(selectedProduto, selectedSize, selectedColor)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-header">Vendas / PDV</h1>
        <p className="page-subheader">Ponto de venda</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Product search */}
        <div className="lg:col-span-3 stat-card space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome ou SKU..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto">
              {produtos.map((p) => {
                const semEstoque = totalEstoque(p) === 0;
                return (
                  <button
                    key={p.id}
                    onClick={() => openModal(p)}
                    disabled={semEstoque}
                    className={[
                      "flex flex-col items-start p-3 rounded-lg border bg-background transition-all text-left",
                      semEstoque
                        ? "border-border opacity-50 cursor-not-allowed"
                        : "border-border hover:border-primary/40 hover:shadow-sm cursor-pointer",
                    ].join(" ")}
                  >
                    <div className="flex items-start justify-between w-full gap-1">
                      <span className="text-sm font-medium text-foreground leading-tight">{p.name}</span>
                      {semEstoque && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-destructive/10 text-destructive font-medium shrink-0">
                          Sem estoque
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">SKU: {p.sku}</span>
                    <span className="text-sm font-bold text-primary mt-1">R$ {p.sellPrice.toFixed(2)}</span>
                    <div className="flex gap-1 mt-1.5 flex-wrap">
                      {p.sizes.map((s) => {
                        const qty = sizeQty(p, s);
                        const badgeClass =
                          qty === 0
                            ? "bg-destructive/10 text-destructive line-through"
                            : qty <= 5
                            ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                            : "bg-secondary text-secondary-foreground";
                        return (
                          <span key={s} className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${badgeClass}`}>
                            {s}{qty > 0 && <span className="opacity-70"> ({qty})</span>}
                          </span>
                        );
                      })}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Cart */}
        <div className="lg:col-span-2 stat-card flex flex-col">
          <h3 className="text-sm font-semibold text-foreground mb-3">Carrinho</h3>
          {cart.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-sm text-muted-foreground">Carrinho vazio</p>
            </div>
          ) : (
            <div className="flex-1 space-y-3 overflow-y-auto max-h-[350px]">
              {cart.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2 rounded-lg bg-background border border-border">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.size} · {item.color}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => updateQty(idx, -1)} className="h-6 w-6 rounded bg-secondary flex items-center justify-center hover:bg-accent">
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="text-sm w-6 text-center font-medium">{item.qty}</span>
                    <button onClick={() => updateQty(idx, 1)} className="h-6 w-6 rounded bg-secondary flex items-center justify-center hover:bg-accent">
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <span className="text-sm font-semibold w-20 text-right text-foreground">
                    R$ {(item.price * item.qty).toFixed(2)}
                  </span>
                  <button onClick={() => removeItem(idx)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Totals */}
          <div className="mt-4 pt-4 border-t border-border space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="text-foreground">R$ {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Desconto</span>
              <Input
                type="number"
                className="w-24 h-7 text-right text-sm"
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value))}
              />
            </div>
            <div className="flex justify-between text-lg font-bold">
              <span className="text-foreground">Total</span>
              <span className="text-primary">R$ {total.toFixed(2)}</span>
            </div>
          </div>

          {/* Payment */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            {(["DINHEIRO", "CARTAO", "PIX"] as Pagamento[]).map((p) => {
              const icon = p === "DINHEIRO" ? <Banknote className="h-4 w-4" /> : p === "CARTAO" ? <CreditCard className="h-4 w-4" /> : <QrCode className="h-4 w-4" />;
              const label = p === "DINHEIRO" ? "Dinheiro" : p === "CARTAO" ? "Cartão" : "Pix";
              return (
                <Button
                  key={p}
                  variant={pagamento === p ? "default" : "outline"}
                  className="flex flex-col h-auto py-3 gap-1"
                  onClick={() => setPagamento(p)}
                >
                  {icon}
                  <span className="text-[10px]">{label}</span>
                </Button>
              );
            })}
          </div>

          <Button
            className="mt-3 w-full"
            disabled={cart.length === 0 || finalizarVenda.isPending}
            onClick={handleFinalizar}
          >
            {finalizarVenda.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Finalizar Venda
          </Button>
        </div>
      </div>

      {/* Modal de seleção de variante */}
      <Dialog open={!!selectedProduto} onOpenChange={(open) => !open && closeModal()}>
        <DialogContent className="sm:max-w-sm">
          {selectedProduto && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedProduto.name}</DialogTitle>
                <p className="text-sm text-muted-foreground">SKU: {selectedProduto.sku}</p>
              </DialogHeader>

              <div className="space-y-4 pt-2">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-muted-foreground">Preço unitário</span>
                  <span className="text-xl font-bold text-primary">R$ {selectedProduto.sellPrice.toFixed(2)}</span>
                </div>

                {/* Tamanho */}
                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground">Tamanho</p>
                  <div className="flex gap-2 flex-wrap">
                    {selectedProduto.sizes.map((s) => {
                      const qty = sizeQty(selectedProduto, s);
                      const isSelected = selectedSize === s;
                      const isOut = qty === 0;
                      return (
                        <button
                          key={s}
                          disabled={isOut}
                          onClick={() => handleSizeSelect(s)}
                          className={[
                            "px-3 py-1.5 rounded-md border text-sm font-medium transition-all",
                            isOut
                              ? "border-border text-muted-foreground/40 line-through cursor-not-allowed"
                              : isSelected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border hover:border-primary/60 text-foreground",
                          ].join(" ")}
                        >
                          {s}
                          {!isOut && <span className="ml-1 text-[10px] opacity-60">({qty})</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Cor */}
                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground">Cor</p>
                  <div className="flex gap-2 flex-wrap">
                    {selectedProduto.colors.map((c) => {
                      const qty = varianteQty(selectedProduto, selectedSize, c);
                      const isSelected = selectedColor === c;
                      const isOut = qty === 0;
                      return (
                        <button
                          key={c}
                          disabled={isOut}
                          onClick={() => { setSelectedColor(c); setSelectedQty(1); }}
                          className={[
                            "px-3 py-1.5 rounded-md border text-sm font-medium transition-all",
                            isOut
                              ? "border-border text-muted-foreground/40 line-through cursor-not-allowed"
                              : isSelected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border hover:border-primary/60 text-foreground",
                          ].join(" ")}
                        >
                          {c}
                          {!isOut && <span className="ml-1 text-[10px] opacity-60">({qty})</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quantidade */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-foreground">Quantidade</p>
                    {selectedSize && selectedColor && (
                      <span className="text-xs text-muted-foreground">
                        Disponível: <span className={modalMaxQty <= 5 ? "text-yellow-600 font-medium" : ""}>{modalMaxQty}</span>
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setSelectedQty((q) => Math.max(1, q - 1))}
                      className="h-8 w-8 rounded-md border border-border flex items-center justify-center hover:bg-accent"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="text-lg font-semibold w-10 text-center">{selectedQty}</span>
                    <button
                      onClick={() => setSelectedQty((q) => Math.min(modalMaxQty, q + 1))}
                      disabled={selectedQty >= modalMaxQty}
                      className="h-8 w-8 rounded-md border border-border flex items-center justify-center hover:bg-accent disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                {/* Subtotal da adição */}
                <div className="flex items-center justify-between pt-1 border-t border-border">
                  <span className="text-sm text-muted-foreground">Subtotal</span>
                  <span className="text-base font-bold text-foreground">
                    R$ {(selectedProduto.sellPrice * selectedQty).toFixed(2)}
                  </span>
                </div>

                <Button
                  className="w-full"
                  disabled={!selectedSize || !selectedColor || modalMaxQty === 0}
                  onClick={handleAddToCart}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar ao carrinho
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
