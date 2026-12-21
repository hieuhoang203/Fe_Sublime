"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoginForm } from "@/components/forms/login-form";
import { AuthLayout } from "@/components/layout/auth-layout";
import { useAuth } from "@/contexts/auth-context";

interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const router = useRouter();
  const { login } = useAuth();

  const handleLogin = async (data: LoginFormData) => {
    setLoading(true);
    setError("");

    try {
      const user = await login({
        email: data.email.trim(),
        password: data.password,
      });

      // Backend-driven routing based on verified JWT role
      if (user.role === "ARTIST") {
        router.replace("/artist");
      } else {
        router.replace("/");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <LoginForm onSubmit={handleLogin} loading={loading} error={error} />
    </AuthLayout>
  );
}
