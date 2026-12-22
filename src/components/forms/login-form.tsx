"use client";

import * as React from "react";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { API_CONFIG } from "@/constant";
import { Eye, EyeOff, Loader2 } from "lucide-react";

interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

interface LoginFormProps {
  onSubmit: (data: LoginFormData) => void;
  loading?: boolean;
  error?: string;
}

export function LoginForm({
  onSubmit,
  loading = false,
  error,
}: LoginFormProps) {
  const [formData, setFormData] = useState<LoginFormData>({
    email: "",
    password: "",
    rememberMe: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Partial<LoginFormData>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<LoginFormData> = {};

    if (!formData.email.trim()) {
      newErrors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!formData.password.trim()) {
      newErrors.password = "Please enter your password.";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const handleInputChange = (
    field: keyof LoginFormData,
    value: string | boolean
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <div className="w-full max-w-[460px] bg-[#121212] rounded-xl px-8 sm:px-12 py-10 shadow-2xl border border-white/[0.06]">
      <div className="flex flex-col items-center text-center mb-8">
        <Logo size="lg" showText={false} className="mb-4" />
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          Log in to Sublime
        </h1>
      </div>

      {/* Social Buttons - Wired to Spring Security OAuth2 */}
      <div className="space-y-2.5 mb-7">
        <button
          type="button"
          onClick={() => {
            window.location.href = `${API_CONFIG.BASE_URL}/oauth2/authorization/google`;
          }}
          className="w-full h-12 rounded-full border border-[#727272] hover:border-white bg-transparent text-white text-sm font-bold flex items-center justify-center gap-3 transition-colors"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24">
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
          </svg>
          Continue with Google
        </button>

        <button
          type="button"
          onClick={() => {
            window.location.href = `${API_CONFIG.BASE_URL}/oauth2/authorization/facebook`;
          }}
          className="w-full h-12 rounded-full border border-[#727272] hover:border-white bg-transparent text-white text-sm font-bold flex items-center justify-center gap-3 transition-colors"
        >
          <svg className="h-5 w-5 text-[#1877F2]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
          </svg>
          Continue with Facebook
        </button>
      </div>

      <hr className="border-white/10 mb-7" />

      {error && (
        <div className="mb-5 p-3.5 bg-[#f15e6c]/15 border border-[#f15e6c]/40 rounded-md">
          <p className="text-[#f15e6c] text-sm text-center font-medium">
            {error}
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-sm font-bold text-white block">
            Email address
          </label>
          <input
            type="email"
            placeholder="name@domain.com"
            value={formData.email}
            onChange={(e) => handleInputChange("email", e.target.value)}
            className={`w-full form-input-enhanced ${
              errors.email ? "border-[#f15e6c]" : ""
            }`}
          />
          {errors.email && (
            <p className="text-[#f15e6c] text-xs">{errors.email}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-bold text-white block">Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={formData.password}
              onChange={(e) => handleInputChange("password", e.target.value)}
              className={`w-full form-input-enhanced pr-11 ${
                errors.password ? "border-[#f15e6c]" : ""
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#b3b3b3] hover:text-white transition-colors"
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="text-[#f15e6c] text-xs">{errors.password}</p>
          )}
        </div>

        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2.5 cursor-pointer text-sm text-[#b3b3b3] hover:text-white">
            <input
              type="checkbox"
              checked={formData.rememberMe}
              onChange={(e) =>
                handleInputChange("rememberMe", e.target.checked)
              }
              className="accent-[#1ed760] w-4 h-4 rounded cursor-pointer"
            />
            <span>Remember me</span>
          </label>
          <Link
            href="/forgot-password"
            className="text-sm text-white underline hover:text-[#1ed760] transition-colors"
          >
            Forgot your password?
          </Link>
        </div>

        <Button
          type="submit"
          variant="spotify"
          disabled={loading}
          className="w-full h-12 text-base mt-2"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              Logging in...
            </span>
          ) : (
            "Log In"
          )}
        </Button>
      </form>

      <hr className="border-white/10 my-7" />

      <p className="text-center text-sm text-[#b3b3b3]">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="text-white font-semibold underline hover:text-[#1ed760] transition-colors"
        >
          Sign up for Sublime
        </Link>
      </p>
    </div>
  );
}
