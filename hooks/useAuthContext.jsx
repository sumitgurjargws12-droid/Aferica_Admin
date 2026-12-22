"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  authService,
  setAuthTokenProvider,
  setOnUnauthorizedHandler,
} from "../services";

const TOKEN_STORAGE_KEY = "africas-bet-deshboad-token";
const AuthContext = createContext(null);

function readStoredToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

setAuthTokenProvider(readStoredToken);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [token, setToken] = useState(null);
  const [hasAdmin, setHasAdmin] = useState(true);
  const [authLoading, setAuthLoading] = useState(true);
  const [statusError, setStatusError] = useState("");

  const clearSession = useCallback(() => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
    setToken(null);
    setAdmin(null);
  }, []);

  const persistSession = useCallback((session) => {
    if (typeof window !== "undefined" && session?.token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, session.token);
    }
    setToken(session?.token || null);
    setAdmin(session?.admin || null);
    setHasAdmin(true);
  }, []);

  useEffect(() => {
    setAuthTokenProvider(readStoredToken);
    setOnUnauthorizedHandler(clearSession);

    let active = true;
    const stored = readStoredToken();

    const bootstrap = async () => {
      try {
        const statusRes = await authService.status();
        if (active && statusRes) {
          setHasAdmin(Boolean(statusRes.hasAdmin));
          setStatusError("");
        }

        if (stored) {
          const me = await authService.me();
          if (active && me) {
            setToken(stored);
            setAdmin(me);
          } else if (active) {
            clearSession();
          }
        }
      } catch (err) {
        if (active) {
          if (!stored) {
            setStatusError(
              err?.message ||
                "Auth API reachable nahi hai. BackEnd deploy/start check karo."
            );
          }
          clearSession();
        }
      } finally {
        if (active) {
          setAuthLoading(false);
        }
      }
    };

    bootstrap();
    return () => {
      active = false;
    };
  }, [clearSession]);

  const register = useCallback(
    async ({ adminId, password, name }) => {
      const res = await authService.register({ adminId, password, name });
      persistSession(res);
      return res;
    },
    [persistSession]
  );

  const login = useCallback(
    async ({ adminId, password }) => {
      const res = await authService.login({ adminId, password });
      persistSession(res);
      return res;
    },
    [persistSession]
  );

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const refreshProfile = useCallback(async () => {
    const me = await authService.me();
    if (me) {
      setAdmin(me);
    }
    return me;
  }, []);

  const updateProfile = useCallback(
    async ({ adminId, name, currentPassword, newPassword }) => {
      const res = await authService.updateProfile({
        adminId,
        name,
        currentPassword,
        newPassword,
      });
      persistSession(res);
      return res;
    },
    [persistSession]
  );

  return (
    <AuthContext.Provider
      value={{
        admin,
        token,
        hasAdmin,
        authLoading,
        statusError,
        isAuthenticated: Boolean(admin && token),
        register,
        login,
        refreshProfile,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
