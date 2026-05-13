import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface MeResponse {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export interface UsuarioResponse {
  id: number;
  name: string;
  email: string;
  role: string;
  active: boolean;
  passwordChangeRequired: boolean;
  createdAt: string;
}

export interface AtualizarPerfilPayload {
  name: string;
  email: string;
}

export interface TrocarSenhaPayload {
  senhaAtual: string;
  novaSenha: string;
}

export interface CriarUsuarioPayload {
  name: string;
  email: string;
  password: string;
  role: string;
}

export function useMe() {
  return useQuery({
    queryKey: ["me"],
    queryFn: () => api.get<MeResponse>("/auth/me"),
  });
}

export function useAtualizarPerfil() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: AtualizarPerfilPayload) => api.patch<MeResponse>("/auth/me", body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["me"] }),
  });
}

export function useTrocarSenha() {
  return useMutation({
    mutationFn: (body: TrocarSenhaPayload) => api.patch("/auth/me/senha", body),
  });
}

export function useUsuarios() {
  return useQuery({
    queryKey: ["usuarios"],
    queryFn: () => api.get<UsuarioResponse[]>("/usuarios"),
  });
}

export function useCriarUsuario() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CriarUsuarioPayload) => api.post<UsuarioResponse>("/usuarios", body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["usuarios"] }),
  });
}

export function useToggleAtivo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.patch<UsuarioResponse>(`/usuarios/${id}/ativo`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["usuarios"] }),
  });
}

export function useResetarSenha() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.patch(`/usuarios/${id}/reset-senha`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["usuarios"] }),
  });
}
