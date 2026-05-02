"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { api } from "@/lib/api/client";
import { apiEndpoints } from "@/lib/api/endpoints";
import type { UserDetail } from "@/lib/api/types";

export interface RegisterData {
  name: string;
  surname: string;
  email: string;
  password: string;
}

interface AuthContextType {
  user: UserDetail | null;
  loading: boolean;
  login: (email: string, password: string, rememberMe: boolean) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = async () => {
    try {
      const me = await api.get<UserDetail>(apiEndpoints.auth.me);
      setUser(me);
    } catch {
      setUser(null);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchMe().finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string, rememberMe: boolean) => {
    const me = await api.post<UserDetail>(apiEndpoints.auth.login, {
      email,
      password,
      rememberMe,
    });
    setUser(me);
  };

  const register = async (data: RegisterData) => {
    const me = await api.post<UserDetail>(apiEndpoints.auth.register, data);
    setUser(me);
  };

  const logout = async () => {
    await api.post(apiEndpoints.auth.logout);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refresh: fetchMe }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function hasRole(user: UserDetail | null, role: string): boolean {
  return user?.roles.includes(role) ?? false;
}

export function isStaff(user: UserDetail | null): boolean {
  return hasRole(user, "Admin") || hasRole(user, "Employee");
}
