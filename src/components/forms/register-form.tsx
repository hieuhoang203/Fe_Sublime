"use client";

import * as React from "react";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { Eye, EyeOff, Loader2, User, Mic2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface RegisterFormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  agreeToTerms: boolean;
  role: "user" | "artist";
  stageName?: string;
}

interface RegisterFormErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  agreeToTerms?: string;
  role?: string;
  stageName?: string;
}

interface RegisterFormProps {
  onSubmit: (data: RegisterFormData) => void;
  loading?: boolean;
  error?: string;
}

export function RegisterForm({
  onSubmit,
  loading = false,
  error,
}: RegisterFormProps) {
  const [formData, setFormData] = useState<RegisterFormData>({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    agreeToTerms: false,
    role: "user",
    stageName: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<RegisterFormErrors>({});

  const validateForm = (): boolean => {
    const newErrors: RegisterFormErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = "First name is required.";
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = "Last name is required.";
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address.";
    }
    if (!formData.password.trim()) {
      newErrors.password = "Password is required.";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters.";
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password =
        "Must contain uppercase, lowercase, and a number.";
    }
    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = "Please confirm your password.";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }
    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = "You must agree to the terms and conditions.";
    }
    if (formData.role === "artist" && !formData.stageName?.trim()) {
      newErrors.stageName = "Stage name is required for artists.";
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
    field: keyof RegisterFormData,
    value: string | boolean
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <div className="w-full max-w-[480px] bg-[#121212] rounded-xl px-8 sm:px-12 py-10 shadow-2xl border border-white/[0.06]">
      <div className="flex flex-col items-center text-center mb-7">
        <Logo size="lg" showText={false} className="mb-4" />
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          Sign up to start listening
        </h1>
      </div>

      {error && (
        <div className="mb-5 p-3.5 bg-[#f15e6c]/15 border border-[#f15e6c]/40 rounded-md">
          <p className="text-[#f15e6c] text-sm text-center font-medium">
            {error}
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Account Type */}
        <div className="space-y-1.5">
          <label className="text-sm font-bold text-white block">
            Account type
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleInputChange("role", "user")}
              className={cn(
                "p-3 rounded-md border text-left transition-colors",
                formData.role === "user"
                  ? "border-[#1ed760] bg-[#1ed760]/10 text-white"
                  : "border-[#727272] hover:border-white text-[#b3b3b3]"
              )}
            >
              <div className="flex items-center gap-2 font-bold text-sm text-white">
                <User className="h-4 w-4 text-[#1ed760]" />
                Listener
              </div>
              <p className="text-xs text-[#b3b3b3] mt-0.5">Stream & playlists</p>
            </button>
            <button
              type="button"
              onClick={() => handleInputChange("role", "artist")}
              className={cn(
                "p-3 rounded-md border text-left transition-colors",
                formData.role === "artist"
                  ? "border-[#1ed760] bg-[#1ed760]/10 text-white"
                  : "border-[#727272] hover:border-white text-[#b3b3b3]"
              )}
            >
              <div className="flex items-center gap-2 font-bold text-sm text-white">
                <Mic2 className="h-4 w-4 text-[#1ed760]" />
                Artist
              </div>
              <p className="text-xs text-[#b3b3b3] mt-0.5">Publish your music</p>
            </button>
          </div>
        </div>

        {/* Name Fields */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-sm font-bold text-white block">
              First name
            </label>
            <input
              type="text"
              placeholder="First name"
              value={formData.firstName}
              onChange={(e) => handleInputChange("firstName", e.target.value)}
              className={`w-full form-input-enhanced ${
                errors.firstName ? "border-[#f15e6c]" : ""
              }`}
            />
            {errors.firstName && (
              <p className="text-[#f15e6c] text-xs">{errors.firstName}</p>
            )}
          </div>
          <div className="space-y-1">
            <label className="text-sm font-bold text-white block">
              Last name
            </label>
            <input
              type="text"
              placeholder="Last name"
              value={formData.lastName}
              onChange={(e) => handleInputChange("lastName", e.target.value)}
              className={`w-full form-input-enhanced ${
                errors.lastName ? "border-[#f15e6c]" : ""
              }`}
            />
            {errors.lastName && (
              <p className="text-[#f15e6c] text-xs">{errors.lastName}</p>
            )}
          </div>
        </div>

        {/* Stage Name for Artists */}
        {formData.role === "artist" && (
          <div className="space-y-1">
            <label className="text-sm font-bold text-white block">
              Stage name
            </label>
            <input
              type="text"
              placeholder="Your artist name"
              value={formData.stageName || ""}
              onChange={(e) => handleInputChange("stageName", e.target.value)}
              className={`w-full form-input-enhanced ${
                errors.stageName ? "border-[#f15e6c]" : ""
              }`}
            />
            {errors.stageName && (
              <p className="text-[#f15e6c] text-xs">{errors.stageName}</p>
            )}
          </div>
        )}

        {/* Email */}
        <div className="space-y-1">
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

        {/* Password */}
        <div className="space-y-1">
          <label className="text-sm font-bold text-white block">Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="At least 8 characters"
              value={formData.password}
              onChange={(e) => handleInputChange("password", e.target.value)}
              className={`w-full form-input-enhanced pr-11 ${
                errors.password ? "border-[#f15e6c]" : ""
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#b3b3b3] hover:text-white"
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

        {/* Confirm Password */}
        <div className="space-y-1">
          <label className="text-sm font-bold text-white block">
            Confirm password
          </label>
          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Re-enter your password"
              value={formData.confirmPassword}
              onChange={(e) =>
                handleInputChange("confirmPassword", e.target.value)
              }
              className={`w-full form-input-enhanced pr-11 ${
                errors.confirmPassword ? "border-[#f15e6c]" : ""
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#b3b3b3] hover:text-white"
            >
              {showConfirmPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="text-[#f15e6c] text-xs">{errors.confirmPassword}</p>
          )}
        </div>

        {/* Terms */}
        <div className="space-y-1 pt-1">
          <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#b3b3b3]">
            <input
              type="checkbox"
              checked={formData.agreeToTerms}
              onChange={(e) =>
                handleInputChange("agreeToTerms", e.target.checked)
              }
              className="accent-[#1ed760] w-4 h-4 mt-0.5 rounded cursor-pointer"
            />
            <span className="leading-relaxed">
              I agree to Sublime&apos;s{" "}
              <Link href="/terms" className="text-[#1ed760] underline">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="text-[#1ed760] underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {errors.agreeToTerms && (
            <p className="text-[#f15e6c] text-xs">{errors.agreeToTerms}</p>
          )}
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
              Creating account...
            </span>
          ) : (
            "Sign Up"
          )}
        </Button>
      </form>

      <hr className="border-white/10 my-7" />

      <p className="text-center text-sm text-[#b3b3b3]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="text-white font-semibold underline hover:text-[#1ed760] transition-colors"
        >
          Log in here
        </Link>
      </p>
    </div>
  );
}
