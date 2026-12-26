"use client";

import { useEffect } from "react";
import { OptimizedLink } from "./optimized-link";
import { usePathname } from "next/navigation";
import { useSidebar } from "@/contexts/sidebar-context";
import { useNotifications } from "@/contexts/notification-context";
import { useMusicPlayer } from "@/contexts/music-player-context";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Home,
  Search,
  Library,
  Plus,
  Heart,
  Settings,
  BarChart3,
  Users,
  Music,
  Album,
  Mic,
  Upload,
  TrendingUp,
  Tag,
  PanelLeftClose,
  PanelLeftOpen,
  ListMusic,
  Radio,
  Sparkles,
  Mail,
  X,
} from "lucide-react";

interface SidebarProps {
  userType: "admin" | "artist" | "user";
}

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const getNavItems = (userType: "admin" | "artist" | "user"): NavItem[] => {
  switch (userType) {
    case "admin":
      return [
        { name: "Overview", href: "/admin", icon: BarChart3 },
        { name: "Users", href: "/admin/users", icon: Users },
        { name: "Artists", href: "/admin/artists", icon: Mic },
        { name: "Songs", href: "/admin/songs", icon: Music },
        { name: "Albums", href: "/admin/albums", icon: Album },
        { name: "Genres", href: "/admin/genres", icon: Tag },
        { name: "Emails", href: "/admin/emails", icon: Mail },
        { name: "Settings", href: "/admin/settings", icon: Settings },
      ];
    case "artist":
      return [
        { name: "Overview", href: "/artist", icon: BarChart3 },
        { name: "My Songs", href: "/artist/songs", icon: Music },
        { name: "My Albums", href: "/artist/albums", icon: Album },
        { name: "Upload Track", href: "/artist/upload", icon: Upload },
        { name: "Analytics", href: "/artist/analytics", icon: TrendingUp },
        { name: "Settings", href: "/artist/settings", icon: Settings },
      ];
    case "user":
      return [
        { name: "Home", href: "/", icon: Home },
        { name: "Search", href: "/user/search", icon: Search },
        { name: "Your Library", href: "/user/library", icon: Library },
        { name: "Playlists", href: "/user/playlists", icon: ListMusic },
        { name: "Live Jam Room", href: "/user/jam", icon: Radio },
        { name: "Sound DNA", href: "/user/sound-dna", icon: Sparkles },
        { name: "Settings", href: "/user/settings", icon: Settings },
      ];
    default:
      return [];
  }
};

export function SharedSidebar({ userType }: SidebarProps) {
  const pathname = usePathname();
  const { isCollapsed, isInitialized, toggleSidebar, isMobileOpen, closeMobile } =
    useSidebar();
  const { unreadByRoute, markRouteAsRead } = useNotifications();
  const { likedCount } = useMusicPlayer();
  const navItems = getNavItems(userType);

  // Auto-close mobile drawer on route navigation
  useEffect(() => {
    closeMobile();
  }, [pathname, closeMobile]);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!isMobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMobile();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isMobileOpen, closeMobile]);

  if (!isInitialized) {
    return (
      <aside className="hidden md:block w-[260px] lg:w-[280px] shrink-0 bg-[#121212] rounded-lg h-full" />
    );
  }

  const renderNavAndLibrary = (compact: boolean, onItemClick?: () => void) => (
    <>
      {/* Navigation Links with Per-Section Live Unread Badges */}
      <nav className="px-2 py-1 space-y-0.5">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const sectionUnread = unreadByRoute[item.href] || 0;
          const handleNavClick = () => {
            if (sectionUnread > 0) {
              markRouteAsRead(item.href);
            }
            onItemClick?.();
          };
          const linkContent = (
            <OptimizedLink
              href={item.href}
              onClick={handleNavClick}
              className={cn(
                "relative flex items-center gap-3.5 rounded-md text-sm font-semibold transition-colors duration-150",
                compact ? "justify-center w-12 h-12 mx-auto" : "px-3 py-2.5",
                isActive
                  ? "bg-[#232323] text-white"
                  : "text-[#b3b3b3] hover:text-white hover:bg-[#1f1f1f]"
              )}
            >
              <div className="relative shrink-0">
                <item.icon
                  className={cn(
                    "h-5 w-5",
                    isActive ? "text-white" : "text-[#b3b3b3]"
                  )}
                />
                {compact && sectionUnread > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#1ed760] text-black text-[9px] font-black flex items-center justify-center ring-2 ring-[#121212]">
                    {sectionUnread > 99 ? "99+" : sectionUnread}
                  </span>
                )}
              </div>
              {!compact && (
                <>
                  <span className="truncate flex-1">{item.name}</span>
                  {sectionUnread > 0 && (
                    <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#1ed760] text-black text-[10px] font-black flex items-center justify-center shrink-0">
                      {sectionUnread > 99 ? "99+" : sectionUnread}
                    </span>
                  )}
                </>
              )}
            </OptimizedLink>
          );

          return (
            <div key={item.name}>
              {compact ? (
                <Tooltip>
                  <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                  <TooltipContent
                    side="right"
                    className="bg-[#282828] border-white/10 text-white text-xs font-semibold"
                  >
                    {item.name}
                    {sectionUnread > 0 ? ` (${sectionUnread} unread)` : ""}
                  </TooltipContent>
                </Tooltip>
              ) : (
                linkContent
              )}
            </div>
          );
        })}
      </nav>

      {/* Real User Library Section */}
      {userType === "user" && (
        <div className="flex-1 flex flex-col min-h-0 mt-2 border-t border-white/[0.06] pt-2 px-2 pb-3 space-y-2 overflow-y-auto">
          <OptimizedLink
            href="/user/liked"
            onClick={onItemClick}
            className={cn(
              "flex items-center gap-3 p-2 rounded-md transition-colors duration-150",
              compact && "justify-center p-1.5",
              pathname === "/user/liked" ? "bg-[#232323]" : "hover:bg-[#1f1f1f]"
            )}
          >
            <div className="w-12 h-12 rounded-[4px] bg-gradient-to-br from-[#450af5] via-[#6d5ce7] to-[#c4efd9] shrink-0 flex items-center justify-center shadow-sm">
              <Heart className="h-5 w-5 text-white fill-white" />
            </div>
            {!compact && (
              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    "text-sm font-medium truncate",
                    pathname === "/user/liked" ? "text-[#1ed760]" : "text-white"
                  )}
                >
                  Liked Songs
                </p>
                <p className="text-xs text-[#b3b3b3] truncate">
                  Playlist • {likedCount} {likedCount === 1 ? "song" : "songs"}
                </p>
              </div>
            )}
          </OptimizedLink>

          {!compact && (
            <div className="mt-2 rounded-lg bg-[#1f1f1f] p-4 space-y-2.5">
              <p className="text-sm font-bold text-white">
                Create your first playlist
              </p>
              <p className="text-xs text-[#b3b3b3] leading-relaxed">
                Organize your favorite tracks from Sublime into custom mixes.
              </p>
              <OptimizedLink
                href="/user/playlists"
                onClick={onItemClick}
                className="inline-block mt-1 px-4 py-1.5 rounded-full bg-white hover:scale-105 text-black text-xs font-bold transition-transform"
              >
                Create playlist
              </OptimizedLink>
            </div>
          )}
        </div>
      )}
    </>
  );

  return (
    <TooltipProvider delayDuration={150}>
      {/* Desktop / Tablet Persistent Sidebar */}
      <aside
        className={cn(
          "hidden md:flex bg-[#121212] rounded-lg h-full flex-col shrink-0 transition-all duration-200 overflow-hidden",
          isCollapsed ? "w-[72px]" : "w-[240px] lg:w-[280px]"
        )}
      >
        <div
          className={cn(
            "flex items-center px-4 pt-3 pb-2",
            isCollapsed ? "justify-center px-2" : "justify-between"
          )}
        >
          <button
            type="button"
            onClick={toggleSidebar}
            title={isCollapsed ? "Expand Your Library" : "Collapse Your Library"}
            className="flex items-center gap-3 text-[#b3b3b3] hover:text-white transition-colors py-1.5 px-1 rounded-md group"
          >
            {isCollapsed ? (
              <PanelLeftOpen className="h-5 w-5" />
            ) : (
              <>
                <Library className="h-5 w-5" />
                <span className="text-sm font-bold tracking-tight">
                  {userType === "admin"
                    ? "Admin Studio"
                    : userType === "artist"
                    ? "Artist Studio"
                    : "Your Library"}
                </span>
              </>
            )}
          </button>

          {!isCollapsed && (
            <div className="flex items-center gap-1">
              {userType === "user" && (
                <OptimizedLink
                  href="/user/playlists"
                  className="w-8 h-8 rounded-full text-[#b3b3b3] hover:text-white hover:bg-[#1f1f1f] flex items-center justify-center transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </OptimizedLink>
              )}
              <button
                type="button"
                onClick={toggleSidebar}
                title="Collapse sidebar"
                className="w-8 h-8 rounded-full text-[#b3b3b3] hover:text-white hover:bg-[#1f1f1f] flex items-center justify-center transition-colors"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {renderNavAndLibrary(isCollapsed)}
      </aside>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            onClick={closeMobile}
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
          />
          <aside className="relative z-10 w-[280px] max-w-[85vw] bg-[#121212] border-r border-white/10 h-full flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-left duration-200">
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/[0.06]">
              <div className="flex items-center gap-2.5 text-white">
                <Library className="h-5 w-5 text-[#1ed760]" />
                <span className="text-sm font-bold tracking-tight">
                  {userType === "admin"
                    ? "Admin Studio"
                    : userType === "artist"
                    ? "Artist Studio"
                    : "Your Library"}
                </span>
              </div>
              <button
                type="button"
                onClick={closeMobile}
                aria-label="Close navigation menu"
                className="w-8 h-8 rounded-full text-[#b3b3b3] hover:text-white hover:bg-[#1f1f1f] flex items-center justify-center"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 flex flex-col min-h-0 overflow-y-auto pt-2">
              {renderNavAndLibrary(false, closeMobile)}
            </div>
          </aside>
        </div>
      )}
    </TooltipProvider>
  );
}
