"use client";

import { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";

interface AuthLayoutProps {
  children: ReactNode;
  showBackButton?: boolean;
  backHref?: string;
}

export function AuthLayout({
  children,
  showBackButton = true,
  backHref = "/",
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#222222] via-[#121212] to-black text-white flex flex-col">
      {/* Minimal Spotify Accounts Header */}
      <header className="px-8 py-6 flex items-center justify-between">
        <Link href="/">
          <Logo size="md" showText={true} />
        </Link>

        {showBackButton && (
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#b3b3b3] hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
        )}
      </header>

      {/* Centered Auth Card Container */}
      <main className="flex-1 flex items-center justify-center px-4 py-6">
        {children}
      </main>

      {/* Minimal Footer */}
      <footer className="py-6 px-4 text-center text-xs text-[#a7a7a7]">
        <p>
          This site is protected by Sublime&apos;s{" "}
          <Link href="/privacy" className="underline hover:text-white">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/terms" className="underline hover:text-white">
            Terms of Service
          </Link>
          .
        </p>
      </footer>
    </div>
  );
}
