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
  completeOAuthLogin: (
    accessToken: string,
    refreshToken?: string | null
  ) => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const persistAuth = useCallback(
    (
      accessToken: string,
      authUser: AuthUser,
      refreshToken?: string | null
    ) => {
      setToken(accessToken);
      setUser(authUser);
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEYS.TOKEN, accessToken);
        if (refreshToken) {
          localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
        }
        localStorage.setItem(STORAGE_KEYS.ACCOUNT, JSON.stringify(authUser));
      }
    },
    []
  );

  const logout = useCallback(() => {
    if (typeof window !== "undefined") {
      const fcmToken = localStorage.getItem("sublime_fcm_token");
      if (fcmToken && localStorage.getItem(STORAGE_KEYS.TOKEN)) {
        AXIOS_API.NOTIFICATION.unregisterFcmToken(fcmToken).catch(() => {});
      }
      localStorage.removeItem("sublime_fcm_token");
      if (localStorage.getItem(STORAGE_KEYS.TOKEN)) {
        AXIOS_API.AUTH.logout().catch(() => {});
      }
    }
    setToken(null);
    setUser(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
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
      const savedRefreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
      const savedUser = localStorage.getItem(STORAGE_KEYS.ACCOUNT);

      if ((savedToken || savedRefreshToken) && savedUser) {
        try {
          if (savedToken) setToken(savedToken);
          setUser(JSON.parse(savedUser));
          const res = await AXIOS_API.AUTH.me();
          if (res.result?.status && res.data) {
            const latestToken = localStorage.getItem(STORAGE_KEYS.TOKEN);
            if (latestToken) setToken(latestToken);
            setUser(res.data);
            localStorage.setItem(STORAGE_KEYS.ACCOUNT, JSON.stringify(res.data));
          } else {
            logout();
          }
        } catch {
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
      const accessToken = res.data?.accessToken || res.data?.token;
      if (!res.result?.status || !accessToken || !res.data?.user) {
        throw new Error(res.result?.responseMessage || "Invalid email or password.");
      }
      persistAuth(accessToken, res.data.user, res.data.refreshToken);
      return res.data.user;
    },
    [persistAuth]
  );

  const adminLogin = useCallback(
    async (payload: LoginPayload): Promise<AuthUser> => {
      const res = await AXIOS_API.AUTH.adminLogin(payload);
      const accessToken = res.data?.accessToken || res.data?.token;
      if (!res.result?.status || !accessToken || !res.data?.user) {
        throw new Error(res.result?.responseMessage || "Invalid email or password.");
      }
      persistAuth(accessToken, res.data.user, res.data.refreshToken);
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
      const accessToken = res.data.accessToken || res.data.token;
      if (accessToken) {
        persistAuth(accessToken, res.data.user, res.data.refreshToken);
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
    async (
      accessToken: string,
      refreshToken?: string | null
    ): Promise<AuthUser> => {
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEYS.TOKEN, accessToken);
        if (refreshToken) {
          localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
        }
      }
      setToken(accessToken);
      const res = await AXIOS_API.AUTH.me();
      if (!res.result?.status || !res.data) {
        logout();
        throw new Error("Could not verify OAuth session.");
      }
      persistAuth(accessToken, res.data, refreshToken);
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
