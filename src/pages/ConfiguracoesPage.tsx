import { useState } from "react";
import { Settings, User, Users, KeyRound, ShieldCheck, Loader2, Plus, RotateCcw, Power } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import {
  useMe,
  useAtualizarPerfil,
  useTrocarSenha,
  useUsuarios,
  useCriarUsuario,
  useToggleAtivo,
  useResetarSenha,
} from "@/hooks/useConfiguracoes";

type Tab = "perfil" | "usuarios";

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Admin",
  GERENTE: "Gerente",
  VENDEDOR: "Vendedor",
  ESTOQUISTA: "Estoquista",
};

const ROLE_COLORS: Record<string, string> = {
  ADMIN: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  GERENTE: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  VENDEDOR: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  ESTOQUISTA: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
};

export default function ConfiguracoesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const [tab, setTab] = useState<Tab>("perfil");

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="page-header flex items-center gap-2">
          <Settings className="h-6 w-6" /> Configurações
        </h1>
        <p className="page-subheader">Gerencie seu perfil e os usuários do sistema</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border">
        <button
          onClick={() => setTab("perfil")}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            tab === "perfil"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <User className="h-4 w-4" /> Meu Perfil
        </button>
        {isAdmin && (
          <button
            onClick={() => setTab("usuarios")}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === "usuarios"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Users className="h-4 w-4" /> Usuários
          </button>
        )}
      </div>

      {tab === "perfil" && <PerfilTab />}
      {tab === "usuarios" && isAdmin && <UsuariosTab />}
    </div>
  );
}

// ── Perfil ────────────────────────────────────────────────────────────────────

function PerfilTab() {
  const { toast } = useToast();
  const { data: me, isLoading } = useMe();

  const [perfilForm, setPerfilForm] = useState({ name: "", email: "" });
  const [perfilEditing, setPerfilEditing] = useState(false);

  const [senhaForm, setSenhaForm] = useState({ senhaAtual: "", novaSenha: "", confirmar: "" });

  const atualizarPerfil = useAtualizarPerfil();
  const trocarSenha = useTrocarSenha();

  function handleEditPerfil() {
    if (!me) return;
    setPerfilForm({ name: me.name, email: me.email });
    setPerfilEditing(true);
  }

  function handleSavePerfil(e: React.FormEvent) {
    e.preventDefault();
    atualizarPerfil.mutate(perfilForm, {
      onSuccess: () => {
        setPerfilEditing(false);
        toast({ title: "Perfil atualizado com sucesso" });
      },
      onError: (err: any) => toast({ title: "Erro", description: err?.message, variant: "destructive" }),
    });
  }

  function handleTrocarSenha(e: React.FormEvent) {
    e.preventDefault();
    if (senhaForm.novaSenha !== senhaForm.confirmar) {
      toast({ title: "As senhas não coincidem", variant: "destructive" });
      return;
    }
    trocarSenha.mutate(
      { senhaAtual: senhaForm.senhaAtual, novaSenha: senhaForm.novaSenha },
      {
        onSuccess: () => {
          setSenhaForm({ senhaAtual: "", novaSenha: "", confirmar: "" });
          toast({ title: "Senha alterada com sucesso" });
        },
        onError: (err: any) => toast({ title: "Erro", description: err?.message, variant: "destructive" }),
      }
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Dados pessoais */}
      <div className="rounded-lg border border-border bg-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold flex items-center gap-2">
            <User className="h-4 w-4" /> Dados Pessoais
          </h2>
          {!perfilEditing && (
            <Button variant="outline" size="sm" onClick={handleEditPerfil}>
              Editar
            </Button>
          )}
        </div>

        {!perfilEditing ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground mb-1">Nome</p>
              <p className="font-medium">{me?.name}</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Email</p>
              <p className="font-medium">{me?.email}</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Perfil</p>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${ROLE_COLORS[me?.role ?? ""]}`}>
                <ShieldCheck className="h-3 w-3" />
                {ROLE_LABELS[me?.role ?? ""] ?? me?.role}
              </span>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Membro desde</p>
              <p className="font-medium">
                {me?.createdAt ? new Date(me.createdAt).toLocaleDateString("pt-BR") : "—"}
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSavePerfil} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Nome</Label>
                <Input
                  value={perfilForm.name}
                  onChange={(e) => setPerfilForm((p) => ({ ...p, name: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={perfilForm.email}
                  onChange={(e) => setPerfilForm((p) => ({ ...p, email: e.target.value }))}
                  required
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={atualizarPerfil.isPending} size="sm">
                {atualizarPerfil.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Salvar
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => setPerfilEditing(false)}>
                Cancelar
              </Button>
            </div>
          </form>
        )}
      </div>

      {/* Trocar senha */}
      <div className="rounded-lg border border-border bg-card p-6 space-y-4">
        <h2 className="font-semibold flex items-center gap-2">
          <KeyRound className="h-4 w-4" /> Trocar Senha
        </h2>
        <form onSubmit={handleTrocarSenha} className="space-y-4 max-w-sm">
          <div className="space-y-1">
            <Label>Senha atual</Label>
            <Input
              type="password"
              value={senhaForm.senhaAtual}
              onChange={(e) => setSenhaForm((p) => ({ ...p, senhaAtual: e.target.value }))}
              required
            />
          </div>
          <div className="space-y-1">
            <Label>Nova senha</Label>
            <Input
              type="password"
              value={senhaForm.novaSenha}
              onChange={(e) => setSenhaForm((p) => ({ ...p, novaSenha: e.target.value }))}
              required
              minLength={6}
            />
          </div>
          <div className="space-y-1">
            <Label>Confirmar nova senha</Label>
            <Input
              type="password"
              value={senhaForm.confirmar}
              onChange={(e) => setSenhaForm((p) => ({ ...p, confirmar: e.target.value }))}
              required
            />
          </div>
          <Button type="submit" disabled={trocarSenha.isPending} size="sm">
            {trocarSenha.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
            Alterar Senha
          </Button>
        </form>
      </div>
    </div>
  );
}

// ── Usuários (ADMIN) ──────────────────────────────────────────────────────────

const EMPTY_NOVO = { name: "", email: "", password: "", role: "VENDEDOR" };

function UsuariosTab() {
  const { toast } = useToast();
  const { data: usuarios, isLoading } = useUsuarios();
  const toggleAtivo = useToggleAtivo();
  const resetarSenha = useResetarSenha();
  const criarUsuario = useCriarUsuario();

  const [novoOpen, setNovoOpen] = useState(false);
  const [novoForm, setNovoForm] = useState(EMPTY_NOVO);

  function handleCriar(e: React.FormEvent) {
    e.preventDefault();
    criarUsuario.mutate(novoForm, {
      onSuccess: () => {
        setNovoOpen(false);
        setNovoForm(EMPTY_NOVO);
        toast({ title: "Usuário criado. Senha temporária deve ser trocada no primeiro acesso." });
      },
      onError: (err: any) => toast({ title: "Erro", description: err?.message, variant: "destructive" }),
    });
  }

  function handleToggle(id: number, active: boolean) {
    toggleAtivo.mutate(id, {
      onSuccess: () =>
        toast({ title: active ? "Usuário desativado" : "Usuário ativado" }),
      onError: (err: any) => toast({ title: "Erro", description: err?.message, variant: "destructive" }),
    });
  }

  function handleReset(id: number) {
    resetarSenha.mutate(id, {
      onSuccess: () => toast({ title: "Troca de senha solicitada no próximo login" }),
      onError: (err: any) => toast({ title: "Erro", description: err?.message, variant: "destructive" }),
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={() => setNovoOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Novo Usuário
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="rounded-lg border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Nome</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Email</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Perfil</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                <th className="text-right px-4 py-3 font-medium text-muted-foreground">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(usuarios ?? []).map((u) => (
                <tr key={u.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3 font-medium">
                    {u.name}
                    {u.passwordChangeRequired && (
                      <span className="ml-2 text-xs text-amber-600 dark:text-amber-400">(troca pendente)</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${ROLE_COLORS[u.role] ?? ""}`}>
                      {ROLE_LABELS[u.role] ?? u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={u.active ? "default" : "secondary"}>
                      {u.active ? "Ativo" : "Inativo"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        title="Forçar troca de senha"
                        onClick={() => handleReset(u.id)}
                        disabled={resetarSenha.isPending}
                      >
                        <RotateCcw className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        title={u.active ? "Desativar" : "Ativar"}
                        onClick={() => handleToggle(u.id, u.active)}
                        disabled={toggleAtivo.isPending}
                        className={u.active ? "text-destructive hover:text-destructive" : "text-green-600 hover:text-green-600"}
                      >
                        <Power className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal novo usuário */}
      <Dialog open={novoOpen} onOpenChange={setNovoOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Novo Usuário</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCriar} className="space-y-4">
            <div className="space-y-1">
              <Label>Nome</Label>
              <Input
                value={novoForm.name}
                onChange={(e) => setNovoForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-1">
              <Label>Email</Label>
              <Input
                type="email"
                value={novoForm.email}
                onChange={(e) => setNovoForm((p) => ({ ...p, email: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-1">
              <Label>Senha temporária</Label>
              <Input
                type="password"
                value={novoForm.password}
                onChange={(e) => setNovoForm((p) => ({ ...p, password: e.target.value }))}
                required
                minLength={6}
                placeholder="Mínimo 6 caracteres"
              />
            </div>
            <div className="space-y-1">
              <Label>Perfil</Label>
              <select
                value={novoForm.role}
                onChange={(e) => setNovoForm((p) => ({ ...p, role: e.target.value }))}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="VENDEDOR">Vendedor</option>
                <option value="ESTOQUISTA">Estoquista</option>
                <option value="GERENTE">Gerente</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setNovoOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={criarUsuario.isPending}>
                {criarUsuario.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Criar
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
