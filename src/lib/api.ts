const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api";

// Access token lives only in memory — never in localStorage
let accessToken: string | null = null;
let isRefreshing = false;
let refreshCallbacks: Array<(token: string | null) => void> = [];

export function setAccessToken(token: string | null) {
  accessToken = token;
}

function onRefreshResolved(token: string | null) {
  refreshCallbacks.forEach((cb) => cb(token));
  refreshCallbacks = [];
}

async function doRefresh(): Promise<string> {
  if (isRefreshing) {
    return new Promise((resolve, reject) => {
      refreshCallbacks.push((token) =>
        token ? resolve(token) : reject(new Error("refresh_failed"))
      );
    });
  }

  isRefreshing = true;
  try {
    const res = await fetch(`${BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) throw new Error("refresh_failed");
    const data = await res.json();
    accessToken = data.accessToken;
    onRefreshResolved(data.accessToken);
    return data.accessToken;
  } catch (err) {
    accessToken = null;
    onRefreshResolved(null);
    throw err;
  } finally {
    isRefreshing = false;
  }
}

async function request<T>(
  path: string,
  options: RequestInit & { _retried?: boolean } = {}
): Promise<T> {
  const { _retried, ...fetchOptions } = options;

  const res = await fetch(`${BASE_URL}${path}`, {
    ...fetchOptions,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...fetchOptions.headers,
    },
  });

  if (res.status === 401 && !_retried) {
    try {
      await doRefresh();
      return request<T>(path, { ...options, _retried: true });
    } catch {
      accessToken = null;
      window.dispatchEvent(new Event("auth:expired"));
      throw new Error("Sessão expirada");
    }
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: "Erro desconhecido" }));
    throw new Error(error.message ?? "Erro na requisição");
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: "POST", body: JSON.stringify(body) }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: "PATCH",
      body: body ? JSON.stringify(body) : undefined,
    }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),

  tryRestoreSession: async (): Promise<{ accessToken: string; user: UserInfo; passwordChangeRequired: boolean } | null> => {
    try {
      const res = await fetch(`${BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) return null;
      const data = await res.json();
      accessToken = data.accessToken;
      return data;
    } catch {
      return null;
    }
  },
};

interface UserInfo {
  id: number;
  name: string;
  email: string;
  role: string;
}
