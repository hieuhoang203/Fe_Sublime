"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
  showText?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: "w-7 h-7 rounded-md",
  md: "w-9 h-9 rounded-lg",
  lg: "w-11 h-11 rounded-lg",
  xl: "w-[52px] h-[52px] rounded-xl",
  "2xl": "w-16 h-16 rounded-xl",
  "3xl": "w-20 h-20 rounded-2xl",
};

const iconPixels = {
  sm: 28,
  md: 36,
  lg: 44,
  xl: 52,
  "2xl": 64,
  "3xl": 80,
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
          "overflow-hidden shrink-0 ring-1 ring-white/15 shadow-md transition-transform duration-150 hover:scale-105",
          sizeClasses[size]
        )}
      >
        <Image
          src="/sublime-logo.png"
          alt="Sublime Logo"
          width={px}
          height={px}
          className="w-full h-full object-cover"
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
