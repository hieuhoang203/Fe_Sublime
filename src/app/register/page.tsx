"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { RegisterForm } from "@/components/forms/register-form";
import { AuthLayout } from "@/components/layout/auth-layout";
import { useAuth } from "@/contexts/auth-context";
import { RegisterFormData } from "@/api/api.service";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [pendingArtist, setPendingArtist] = useState(false);
  const router = useRouter();
  const { register } = useAuth();

  const handleRegister = async (data: RegisterFormData) => {
    setLoading(true);
    setError("");

    try {
      const { pendingApproval } = await register(data);
      if (pendingApproval) {
        setPendingArtist(true);
      } else {
        router.replace("/");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      {pendingArtist ? (
        <div className="w-full max-w-[460px] bg-[#121212] rounded-xl px-8 py-10 shadow-2xl border border-white/[0.06] text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-[#1ed760]/15 flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-8 w-8 text-[#1ed760]" />
          </div>
          <h1 className="text-2xl font-extrabold text-white">
            Artist application submitted
          </h1>
          <p className="text-sm text-[#b3b3b3] leading-relaxed">
            Your artist account has been created and is currently{" "}
            <span className="text-white font-semibold">pending approval</span>{" "}
            by an administrator. Once approved, you can sign in to access
            Sublime for Artists.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Button variant="spotifySecondary" asChild>
              <Link href="/">Back to Player</Link>
            </Button>
            <Button variant="spotify" asChild>
              <Link href="/login">Go to Log in</Link>
            </Button>
          </div>
        </div>
      ) : (
        <RegisterForm
          onSubmit={handleRegister}
          loading={loading}
          error={error}
        />
      )}
    </AuthLayout>
  );
}
