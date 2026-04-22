import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { api, setAccessToken } from "./api";

interface UserInfo {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface AuthContextType {
  user: UserInfo | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  passwordChangeRequired: boolean;
  login: (email: string, password: string) => Promise<{ passwordChangeRequired: boolean }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [passwordChangeRequired, setPasswordChangeRequired] = useState(false);

  // On mount: try to restore session using the httpOnly refresh cookie
  useEffect(() => {
    api.tryRestoreSession()
      .then((data) => {
        if (data) {
          setUser(data.user);
          setPasswordChangeRequired(data.passwordChangeRequired ?? false);
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  // Listen for session expiry (emitted by api.ts on failed refresh)
  useEffect(() => {
    const handleExpired = () => {
      setUser(null);
      setPasswordChangeRequired(false);
    };
    window.addEventListener("auth:expired", handleExpired);
    return () => window.removeEventListener("auth:expired", handleExpired);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const data = await api.post<{
      accessToken: string;
      user: UserInfo;
      passwordChangeRequired: boolean;
    }>("/auth/login", { email, password });

    setAccessToken(data.accessToken);
    setUser(data.user);
    setPasswordChangeRequired(data.passwordChangeRequired ?? false);

    return { passwordChangeRequired: data.passwordChangeRequired ?? false };
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout", {});
    } finally {
      setAccessToken(null);
      setUser(null);
      setPasswordChangeRequired(false);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        passwordChangeRequired,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
