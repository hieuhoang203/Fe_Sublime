"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/components/layout/auth-layout";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { AXIOS_API } from "@/api/api.service";
import { Loader2, CheckCircle2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "otp" | "done">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim()) {
      setError("Please enter your registered email address.");
      return;
    }
    setLoading(true);
    try {
      const res = await AXIOS_API.AUTH.forgotPassword(email.trim());
      if (!res.result?.status) {
        throw new Error(res.result?.responseMessage || "Failed to send OTP.");
      }
      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!otp.trim() || !newPassword.trim()) {
      setError("Please enter the OTP code and your new password.");
      return;
    }
    setLoading(true);
    try {
      const res = await AXIOS_API.AUTH.resetPassword(
        email.trim(),
        otp.trim(),
        newPassword
      );
      if (!res.result?.status) {
        throw new Error(res.result?.responseMessage || "Password reset failed.");
      }
      setStep("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Password reset failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout backHref="/login">
      <div className="w-full max-w-[440px] bg-[#121212] rounded-xl px-8 py-10 shadow-2xl border border-white/[0.06]">
        <div className="flex flex-col items-center text-center mb-7">
          <Logo size="lg" showText={false} className="mb-4" />
          <h1 className="text-2xl font-extrabold text-white">
            Reset your password
          </h1>
          <p className="text-xs text-[#b3b3b3] mt-1.5">
            {step === "email"
              ? "We'll send a 6-digit OTP verification code to your email."
              : step === "otp"
              ? `Enter the 6-digit OTP sent to ${email}`
              : "Your password has been updated."}
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-md bg-[#f15e6c]/15 border border-[#f15e6c]/40 text-sm text-[#f15e6c] text-center">
            {error}
          </div>
        )}

        {step === "email" && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-white block">
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="w-full form-input-enhanced"
              />
            </div>
            <Button
              type="submit"
              variant="spotify"
              disabled={loading}
              className="w-full h-12"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                "Send OTP Code"
              )}
            </Button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleReset} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-white block">
                6-Digit OTP Code
              </label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                maxLength={6}
                className="w-full form-input-enhanced tracking-[0.35em] text-center font-bold"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-white block">
                New Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 chars, upper, lower, number"
                className="w-full form-input-enhanced"
              />
            </div>
            <Button
              type="submit"
              variant="spotify"
              disabled={loading}
              className="w-full h-12"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                "Reset Password"
              )}
            </Button>
          </form>
        )}

        {step === "done" && (
          <div className="text-center space-y-4">
            <CheckCircle2 className="h-12 w-12 text-[#1ed760] mx-auto" />
            <Button
              variant="spotify"
              className="w-full h-12"
              onClick={() => router.push("/login")}
            >
              Return to Log In
            </Button>
          </div>
        )}

        <p className="text-center text-sm text-[#b3b3b3] mt-6">
          Remembered it?{" "}
          <Link href="/login" className="text-white underline hover:text-[#1ed760]">
            Log in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
