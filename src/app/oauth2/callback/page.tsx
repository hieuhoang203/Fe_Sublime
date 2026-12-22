"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Loader2 } from "lucide-react";

function OAuth2CallbackInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { completeOAuthLogin } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const accessToken =
      searchParams.get("accessToken") || searchParams.get("token");
    const refreshToken = searchParams.get("refreshToken");
    const errParam = searchParams.get("error");

    if (errParam) {
      setError(errParam);
      setTimeout(() => router.replace("/login"), 2000);
      return;
    }

    if (!accessToken) {
      router.replace("/login");
      return;
    }

    completeOAuthLogin(accessToken, refreshToken)
      .then((user) => {
        if (user.role === "ARTIST") {
          router.replace("/artist");
        } else {
          router.replace("/");
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "OAuth sign-in failed.");
        setTimeout(() => router.replace("/login"), 2000);
      });
  }, [searchParams, completeOAuthLogin, router]);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-3 px-4 text-center">
      {error ? (
        <div className="p-4 rounded-lg bg-[#f15e6c]/15 border border-[#f15e6c]/40 text-sm text-[#f15e6c] max-w-md">
          {error}
        </div>
      ) : (
        <>
          <Loader2 className="h-8 w-8 animate-spin text-[#1ed760]" />
          <p className="text-sm text-[#b3b3b3]">
            Completing secure sign-in to Sublime...
          </p>
        </>
      )}
    </div>
  );
}

export default function OAuth2CallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-black text-white flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#1ed760]" />
        </div>
      }
    >
      <OAuth2CallbackInner />
    </Suspense>
  );
}
