import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, ApiError, clearToken, getToken, setToken } from "../services/api";

interface AuthContextValue {
  isAuthenticated: boolean;
  isLoading: boolean;
  username: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [username, setUsername] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setIsLoading(false);
      return;
    }
    api
      .get<{ username: string }>("/api/auth/me")
      .then((res) => setUsername(res.username))
      .catch(() => {
        clearToken();
        setUsername(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const login = useCallback(async (usernameInput: string, password: string) => {
    try {
      const res = await api.post<{ access_token: string }>("/api/auth/login", {
        username: usernameInput,
        password,
      });
      setToken(res.access_token);
      setUsername(usernameInput);
    } catch (err) {
      if (err instanceof ApiError) {
        throw new Error(err.message);
      }
      throw err;
    }
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setUsername(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ isAuthenticated: !!username, isLoading, username, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
