import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getCurrentUser } from "../api/client";
import { User } from "../api/types";
import { clearToken, getToken, setToken } from "../utils/storage";

interface AuthContextValue {
  token: string | null;
  user: User | null;
  isLoadingUser: boolean;
  login: (token: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [tokenState, setTokenState] = useState<string | null>(() => getToken());
  const [user, setUser] = useState<User | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(false);

  const logout = useCallback(() => {
    clearToken();
    setTokenState(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!getToken()) {
      setUser(null);
      return;
    }

    setIsLoadingUser(true);
    try {
      setUser(await getCurrentUser());
    } catch {
      logout();
    } finally {
      setIsLoadingUser(false);
    }
  }, [logout]);

  const login = useCallback(
    async (token: string) => {
      setToken(token);
      setTokenState(token);
      await refreshUser();
    },
    [refreshUser],
  );

  useEffect(() => {
    if (tokenState) {
      void refreshUser();
    }
  }, [refreshUser, tokenState]);

  const value = useMemo(
    () => ({
      token: tokenState,
      user,
      isLoadingUser,
      login,
      logout,
      refreshUser,
    }),
    [isLoadingUser, login, logout, refreshUser, tokenState, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }

  return context;
}
