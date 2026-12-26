"use client";

import { useState, useRef, useEffect } from "react";
import {
  Search,
  Bell,
  Home,
  ChevronLeft,
  ChevronRight,
  Disc3,
  LogOut,
  Settings,
  Mic2,
  ShieldCheck,
  Headphones,
  Menu,
  Download,
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useSidebar } from "@/contexts/sidebar-context";
import { useRouter, usePathname } from "next/navigation";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface HeaderProps {
  userType: "admin" | "artist" | "user";
}

export function Header({ userType }: HeaderProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const { toggleMobile } = useSidebar();
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDesktopApp, setIsDesktopApp] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const desktopDownloadUrl =
    process.env.NEXT_PUBLIC_DESKTOP_DOWNLOAD_URL ||
    "https://github.com/hieuhoang203/Fe_Sublime/releases/latest/download/Sublime-Setup-1.0.0.exe";

  useEffect(() => {
    if (typeof window !== "undefined") {
      const desktopFlag =
        Boolean((window as unknown as { sublimeDesktop?: { isDesktop?: boolean } }).sublimeDesktop?.isDesktop) ||
        navigator.userAgent.includes("SublimeDesktop");
      setIsDesktopApp(desktopFlag);
    }
  }, []);

  const isHome = pathname === "/" || pathname === `/${userType}`;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (userType === "user") {
      router.push(
        query.trim()
          ? `/user/search?q=${encodeURIComponent(query.trim())}`
          : "/user/search"
      );
    }
  };

  const handleLogout = () => {
    setMenuOpen(false);
    const wasAdmin = user?.role === "ADMIN" || pathname.startsWith("/admin");
    logout();
    router.push(wasAdmin ? "/admin/login" : "/");
  };

  const displayName = user
    ? user.stageName || `${user.firstName} ${user.lastName}`.trim()
    : "Guest";

  const initials = displayName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="h-14 sm:h-16 shrink-0 bg-black px-2 sm:px-3 flex items-center justify-between gap-2 sm:gap-4 relative z-30">
      {/* Left: Mobile Menu + Brand + History Navigation */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 lg:min-w-[180px]">
        <button
          type="button"
          onClick={toggleMobile}
          aria-label="Open navigation menu"
          className="md:hidden w-9 h-9 rounded-full bg-[#121212] hover:bg-[#1f1f1f] text-[#b3b3b3] hover:text-white flex items-center justify-center transition-colors shrink-0"
        >
          <Menu className="h-5 w-5" />
        </button>

        <Link
          href={userType === "admin" ? "/admin" : userType === "artist" ? "/artist" : "/"}
          className="pl-0.5 sm:pl-1.5 shrink-0"
        >
          <span className="hidden sm:inline-flex">
            <Logo size="md" showText={true} />
          </span>
          <span className="inline-flex sm:hidden">
            <Logo size="sm" showText={false} />
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-1.5 ml-2">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Go back"
            className="w-8 h-8 rounded-full bg-[#121212] hover:bg-[#1f1f1f] text-[#b3b3b3] hover:text-white flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => router.forward()}
            aria-label="Go forward"
            className="w-8 h-8 rounded-full bg-[#121212] hover:bg-[#1f1f1f] text-[#b3b3b3] hover:text-white flex items-center justify-center transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Center: Spotify Home Circle + Pill Search Bar */}
      <div className="flex-1 min-w-0 max-w-[540px] flex items-center justify-center gap-2">
        <Link
          href={userType === "admin" ? "/admin" : userType === "artist" ? "/artist" : "/"}
          title="Home"
          className={cn(
            "hidden sm:flex w-10 h-10 sm:w-11 sm:h-11 rounded-full shrink-0 items-center justify-center transition-all duration-150 hover:scale-105",
            isHome
              ? "bg-[#1f1f1f] text-white"
              : "bg-[#1f1f1f] text-[#b3b3b3] hover:text-white hover:bg-[#2a2a2a]"
          )}
        >
          <Home className="h-5 w-5" />
        </Link>

        <form
          onSubmit={handleSearchSubmit}
          className="flex-1 min-w-0 relative flex items-center bg-[#1f1f1f] hover:bg-[#2a2a2a] focus-within:bg-[#2a2a2a] focus-within:ring-2 focus-within:ring-white rounded-full h-9 sm:h-11 px-3 sm:px-3.5 transition-all duration-150"
        >
          <Search className="h-4 w-4 sm:h-5 sm:w-5 text-[#b3b3b3] shrink-0 mr-2 sm:mr-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              userType === "admin"
                ? "Search admin..."
                : userType === "artist"
                ? "Search tracks..."
                : "What do you want to play?"
            }
            className="w-full min-w-0 bg-transparent text-xs sm:text-sm text-white placeholder:text-[#b3b3b3] focus:outline-none"
          />
          {userType === "user" && (
            <Link
              href="/user/search"
              title="Browse"
              className="hidden sm:inline-flex pl-3 ml-2 border-l border-white/15 text-[#b3b3b3] hover:text-white transition-colors"
            >
              <Disc3 className="h-5 w-5" />
            </Link>
          )}
        </form>
      </div>

      {/* Right: Install Desktop App + Auth Actions OR User Account Menu */}
      <div className="flex items-center justify-end gap-1.5 sm:gap-2 shrink-0 lg:min-w-[180px]">
        {!isDesktopApp && (
          <a
            href={desktopDownloadUrl}
            download="Sublime-Setup-1.0.0.exe"
            title="Download Sublime for Windows (.exe)"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-[#b3b3b3] hover:text-white hover:scale-105 transition-all whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Install App</span>
          </a>
        )}
        {!isAuthenticated ? (
          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/register"
              className="hidden xs:inline-block sm:inline-block text-xs sm:text-sm font-bold text-[#b3b3b3] hover:text-white hover:scale-105 px-2.5 sm:px-4 py-2 transition-all whitespace-nowrap"
            >
              Sign up
            </Link>
            <Button variant="default" size="sm" asChild className="h-9 sm:h-10 px-4 sm:px-6 text-xs sm:text-sm">
              <Link href="/login">Log in</Link>
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-1 sm:gap-2" ref={menuRef}>
            <button
              type="button"
              aria-label="What's new"
              className="hidden sm:flex w-9 h-9 rounded-full text-[#b3b3b3] hover:text-white hover:scale-105 items-center justify-center transition-all"
            >
              <Bell className="h-4 w-4" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                title={displayName}
                className="w-10 h-10 rounded-full bg-[#1f1f1f] p-1 hover:scale-105 transition-transform flex items-center justify-center overflow-hidden"
              >
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={displayName}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-[#1ed760] text-black text-xs font-extrabold flex items-center justify-center">
                    {initials}
                  </div>
                )}
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-md bg-[#282828] border border-white/10 shadow-2xl p-1.5 z-50">
                  <div className="px-3 py-2.5 border-b border-white/10 mb-1">
                    <p className="text-sm font-bold text-white truncate">
                      {displayName}
                    </p>
                    <p className="text-xs text-[#b3b3b3] truncate">
                      {user?.email}
                    </p>
                    <span className="inline-block mt-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#1ed760]/15 text-[#1ed760]">
                      {user?.role}
                    </span>
                  </div>

                  {/* Role-specific studio switcher (ONLY shown to authorized roles) */}
                  {user?.role === "ARTIST" && !pathname.startsWith("/artist") && (
                    <Link
                      href="/artist"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-sm text-sm text-white hover:bg-white/10 transition-colors"
                    >
                      <Mic2 className="h-4 w-4 text-[#1ed760]" />
                      Artist Studio
                    </Link>
                  )}

                  {user?.role === "ADMIN" && !pathname.startsWith("/admin") && (
                    <Link
                      href="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-sm text-sm text-white hover:bg-white/10 transition-colors"
                    >
                      <ShieldCheck className="h-4 w-4 text-[#1ed760]" />
                      Admin Console
                    </Link>
                  )}

                  {(pathname.startsWith("/artist") ||
                    pathname.startsWith("/admin")) && (
                    <Link
                      href="/"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-sm text-sm text-white hover:bg-white/10 transition-colors"
                    >
                      <Headphones className="h-4 w-4 text-[#1ed760]" />
                      Music Player
                    </Link>
                  )}

                  <Link
                    href={`/${userType}/settings`}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-sm text-sm text-white hover:bg-white/10 transition-colors"
                  >
                    <Settings className="h-4 w-4 text-[#b3b3b3]" />
                    Settings
                  </Link>

                  <div className="my-1 border-t border-white/10" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-sm text-sm text-white hover:bg-white/10 transition-colors text-left"
                  >
                    <LogOut className="h-4 w-4 text-[#b3b3b3]" />
                    Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
