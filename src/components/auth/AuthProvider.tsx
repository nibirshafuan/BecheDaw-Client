
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export type AuthUser = {
  id: string;
  _id?: string;
  name: string;
  email: string;
  image?: string | null;
  role: "user" | "buyer" | "seller" | "admin" | string;
  sellerStatus?: string;
  isBlocked?: boolean;
};

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  refreshSession: () => Promise<AuthUser | null>;
  logout: () => Promise<void>;
  getToken: () => Promise<string | null>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const response = await fetch(`${API}/api/auth/get-session`, {
        credentials: "include",
        cache: "no-store",
      });

      if (!response.ok) {
        setUser(null);
        return null;
      }

      const result = await response.json();
      const sessionUser =
        result?.user ||
        result?.data?.user ||
        result?.session?.user ||
        null;

      if (!sessionUser) {
        setUser(null);
        return null;
      }

      const normalized: AuthUser = {
        ...sessionUser,
        id: sessionUser.id || sessionUser._id,
        role: sessionUser.role || "user",
      };

      setUser(normalized);
      return normalized;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const getToken = useCallback(async () => {
    try {
      const response = await fetch(`${API}/api/auth/token`, {
        credentials: "include",
        cache: "no-store",
      });

      if (!response.ok) return null;

      const result = await response.json();
      const token = result?.token || result?.data?.token;

      return typeof token === "string" && token.length > 0
        ? token
        : null;
    } catch {
      return null;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch(`${API}/api/auth/sign-out`, {
        method: "POST",
        credentials: "include",
      });
    } finally {
      setUser(null);
      window.location.assign("/");
    }
  }, []);

  useEffect(() => {
    refreshSession();

    const handleRefresh = () => {
      refreshSession();
    };

    window.addEventListener("bechedaw:auth-change", handleRefresh);

    return () => {
      window.removeEventListener("bechedaw:auth-change", handleRefresh);
    };
  }, [refreshSession]);

  const value = useMemo(
    () => ({
      user,
      loading,
      refreshSession,
      logout,
      getToken,
    }),
    [user, loading, refreshSession, logout, getToken]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}

export function notifyAuthChange() {
  window.dispatchEvent(new Event("bechedaw:auth-change"));
}
