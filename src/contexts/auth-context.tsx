"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import {
  AXIOS_API,
  AuthUser,
  LoginPayload,
  RegisterFormData,
} from "@/api/api.service";
import { STORAGE_KEYS } from "@/constant";

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  adminLogin: (payload: LoginPayload) => Promise<AuthUser>;
  register: (payload: RegisterFormData) => Promise<{
    user: AuthUser;
    pendingApproval: boolean;
  }>;
  updateUserLocal: (updated: AuthUser) => void;
  completeOAuthLogin: (jwt: string) => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const persistAuth = useCallback((jwt: string, authUser: AuthUser) => {
    setToken(jwt);
    setUser(authUser);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.TOKEN, jwt);
      localStorage.setItem(STORAGE_KEYS.ACCOUNT, JSON.stringify(authUser));
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.ACCOUNT);
    }
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      if (typeof window === "undefined") {
        setIsLoading(false);
        return;
      }
      const savedToken = localStorage.getItem(STORAGE_KEYS.TOKEN);
      const savedUser = localStorage.getItem(STORAGE_KEYS.ACCOUNT);

      if (savedToken && savedUser) {
        try {
          setToken(savedToken);
          setUser(JSON.parse(savedUser));
          const res = await AXIOS_API.AUTH.me();
          if (res.result?.status && res.data) {
            setUser(res.data);
            localStorage.setItem(STORAGE_KEYS.ACCOUNT, JSON.stringify(res.data));
          } else {
            logout();
          }
        } catch {
          // Keep cached user only if backend is unreachable? Safer: clear on 401
          if (!localStorage.getItem(STORAGE_KEYS.TOKEN)) {
            setUser(null);
            setToken(null);
          }
        }
      }
      setIsLoading(false);
    };
    initAuth();
  }, [logout]);

  const login = useCallback(
    async (payload: LoginPayload): Promise<AuthUser> => {
      const res = await AXIOS_API.AUTH.login(payload);
      if (!res.result?.status || !res.data?.token) {
        throw new Error(res.result?.responseMessage || "Invalid email or password.");
      }
      persistAuth(res.data.token, res.data.user);
      return res.data.user;
    },
    [persistAuth]
  );

  const adminLogin = useCallback(
    async (payload: LoginPayload): Promise<AuthUser> => {
      const res = await AXIOS_API.AUTH.adminLogin(payload);
      if (!res.result?.status || !res.data?.token) {
        throw new Error(res.result?.responseMessage || "Invalid email or password.");
      }
      persistAuth(res.data.token, res.data.user);
      return res.data.user;
    },
    [persistAuth]
  );

  const register = useCallback(
    async (
      payload: RegisterFormData
    ): Promise<{ user: AuthUser; pendingApproval: boolean }> => {
      const res = await AXIOS_API.AUTH.register(payload);
      if (!res.result?.status || !res.data?.user) {
        throw new Error(res.result?.responseMessage || "Registration failed.");
      }
      if (res.data.token) {
        persistAuth(res.data.token, res.data.user);
        return { user: res.data.user, pendingApproval: false };
      }
      return { user: res.data.user, pendingApproval: true };
    },
    [persistAuth]
  );

  const updateUserLocal = useCallback((updated: AuthUser) => {
    setUser(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.ACCOUNT, JSON.stringify(updated));
    }
  }, []);

  const completeOAuthLogin = useCallback(
    async (jwt: string): Promise<AuthUser> => {
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEYS.TOKEN, jwt);
      }
      setToken(jwt);
      const res = await AXIOS_API.AUTH.me();
      if (!res.result?.status || !res.data) {
        logout();
        throw new Error("Could not verify OAuth session.");
      }
      persistAuth(jwt, res.data);
      return res.data;
    },
    [logout, persistAuth]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: Boolean(user && token),
        login,
        adminLogin,
        register,
        updateUserLocal,
        completeOAuthLogin,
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
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
