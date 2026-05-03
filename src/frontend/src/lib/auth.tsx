"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";

export interface UserDetail {
  id: string;
  name: string;
  surname: string;
  email: string;
  userBanned: boolean;
  roles: string[];
}

interface RegisterData {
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

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const requestRef = useRef(0);

  const refresh = async () => {
    const currentRequest = ++requestRef.current;
    try {
      const res = await fetch("/api/auth/me", {
        credentials: "include",
      });
      if (currentRequest !== requestRef.current) return;
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      } else {
        setUser(null);
      }
    } catch {
      if (currentRequest === requestRef.current) {
        setUser(null);
      }
    }
  };

  useEffect(() => {
    let cancelled = false;
    refresh().finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (email: string, password: string, rememberMe: boolean) => {
    const currentRequest = ++requestRef.current;
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password, rememberMe }),
    });

    if (!res.ok) {
      let msg = "Login failed. Please check your credentials.";
      try {
        const data = await res.json();
        if (data.errors && Array.isArray(data.errors)) {
          msg = data.errors.join(" ");
        } else if (data.message) {
          msg = data.message;
        }
      } catch {
        // ignore
      }
      throw new Error(msg);
    }

    const data = await res.json();
    if (currentRequest === requestRef.current) {
      setUser(data);
    }
  };

  const register = async (data: RegisterData) => {
    const currentRequest = ++requestRef.current;
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      let msg = "Registration failed. Please try again.";
      try {
        const body = await res.json();
        if (body.errors && Array.isArray(body.errors)) {
          msg = body.errors.join(" ");
        } else if (body.message) {
          msg = body.message;
        }
      } catch {
        // ignore
      }
      throw new Error(msg);
    }

    const userData = await res.json();
    if (currentRequest === requestRef.current) {
      setUser(userData);
    }
  };

  const logout = async () => {
    ++requestRef.current;
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}
