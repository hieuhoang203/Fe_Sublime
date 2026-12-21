"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
  showText?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: "w-7 h-7",
  md: "w-8 h-8",
  lg: "w-10 h-10",
  xl: "w-12 h-12",
  "2xl": "w-14 h-14",
  "3xl": "w-16 h-16",
};

const iconPixels = {
  sm: 18,
  md: 22,
  lg: 26,
  xl: 32,
  "2xl": 38,
  "3xl": 44,
};

const textSizeClasses = {
  sm: "text-base",
  md: "text-lg",
  lg: "text-xl",
  xl: "text-2xl",
  "2xl": "text-3xl",
  "3xl": "text-4xl",
};

export function Logo({ size = "md", showText = true, className }: LogoProps) {
  const px = iconPixels[size];
  return (
    <div className={cn("flex items-center gap-2.5 select-none", className)}>
      <div
        className={cn(
          "bg-[#1ed760] rounded-full flex items-center justify-center shrink-0 transition-transform duration-150 hover:scale-105",
          sizeClasses[size]
        )}
      >
        <Image
          src="/logo.png"
          alt="Sublime Logo"
          width={px}
          height={px}
          className="object-contain"
          quality={100}
          priority
        />
      </div>

      {showText && (
        <span
          className={cn(
            "font-bold tracking-tight text-white",
            textSizeClasses[size]
          )}
        >
          Sublime
        </span>
      )}
    </div>
  );
}
