"use client";

import { OptimizedLink } from "./optimized-link";
import { usePathname } from "next/navigation";
import { useSidebar } from "@/contexts/sidebar-context";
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

const libraryQuickItems = [
  {
    id: "liked",
    name: "Liked Songs",
    subtitle: "Playlist • 6 songs",
    href: "/user/liked",
    gradient: "from-[#450af5] via-[#6d5ce7] to-[#c4efd9]",
    isHeart: true,
  },
  {
    id: "1",
    name: "My Favorites",
    subtitle: "Playlist • You",
    href: "/user/playlist/1",
    gradient: "from-[#1db954] to-[#134e4a]",
  },
  {
    id: "2",
    name: "Workout Mix",
    subtitle: "Playlist • You",
    href: "/user/playlist/2",
    gradient: "from-[#e13300] to-[#7c2d12]",
  },
  {
    id: "3",
    name: "Chill Vibes",
    subtitle: "Playlist • You",
    href: "/user/playlist/3",
    gradient: "from-[#0d73ec] to-[#1e1b4b]",
  },
  {
    id: "4",
    name: "Party Hits",
    subtitle: "Playlist • You",
    href: "/user/playlist/4",
    gradient: "from-[#c026d3] to-[#4c1d95]",
  },
];

export function SharedSidebar({ userType }: SidebarProps) {
  const pathname = usePathname();
  const { isCollapsed, isInitialized, toggleSidebar } = useSidebar();
  const navItems = getNavItems(userType);

  if (!isInitialized) {
    return (
      <aside className="w-[280px] shrink-0 bg-[#121212] rounded-lg h-full" />
    );
  }

  return (
    <TooltipProvider delayDuration={150}>
      <aside
        className={cn(
          "bg-[#121212] rounded-lg h-full flex flex-col shrink-0 transition-all duration-200 overflow-hidden",
          isCollapsed ? "w-[72px]" : "w-[280px]"
        )}
      >
        {/* Library / Workspace Header */}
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

        {/* Navigation Links */}
        <nav className="px-2 py-1 space-y-0.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const linkContent = (
              <OptimizedLink
                href={item.href}
                className={cn(
                  "flex items-center gap-3.5 rounded-md text-sm font-semibold transition-colors duration-150",
                  isCollapsed
                    ? "justify-center w-12 h-12 mx-auto"
                    : "px-3 py-2.5",
                  isActive
                    ? "bg-[#232323] text-white"
                    : "text-[#b3b3b3] hover:text-white hover:bg-[#1f1f1f]"
                )}
              >
                <item.icon
                  className={cn(
                    "h-5 w-5 shrink-0",
                    isActive ? "text-white" : "text-[#b3b3b3]"
                  )}
                />
                {!isCollapsed && <span className="truncate">{item.name}</span>}
              </OptimizedLink>
            );

            return (
              <div key={item.name}>
                {isCollapsed ? (
                  <Tooltip>
                    <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                    <TooltipContent
                      side="right"
                      className="bg-[#282828] border-white/10 text-white text-xs font-semibold"
                    >
                      {item.name}
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  linkContent
                )}
              </div>
            );
          })}
        </nav>

        {/* User Library Playlist List (Authentic Spotify Left Panel) */}
        {userType === "user" && (
          <div className="flex-1 flex flex-col min-h-0 mt-2 border-t border-white/[0.06] pt-2">
            {!isCollapsed && (
              <div className="px-3 pb-2 flex items-center gap-1.5 overflow-x-auto">
                <span className="px-3 py-1 rounded-full bg-[#232323] text-xs font-medium text-white shrink-0">
                  Playlists
                </span>
                <OptimizedLink
                  href="/user/library"
                  className="px-3 py-1 rounded-full bg-[#232323] hover:bg-[#2a2a2a] text-xs font-medium text-[#b3b3b3] hover:text-white shrink-0 transition-colors"
                >
                  Artists
                </OptimizedLink>
                <OptimizedLink
                  href="/user/library"
                  className="px-3 py-1 rounded-full bg-[#232323] hover:bg-[#2a2a2a] text-xs font-medium text-[#b3b3b3] hover:text-white shrink-0 transition-colors"
                >
                  Albums
                </OptimizedLink>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-0.5">
              {libraryQuickItems.map((item) => {
                const isActive = pathname === item.href;
                const row = (
                  <OptimizedLink
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 p-2 rounded-md transition-colors duration-150",
                      isCollapsed && "justify-center p-1.5",
                      isActive
                        ? "bg-[#232323]"
                        : "hover:bg-[#1f1f1f]"
                    )}
                  >
                    <div
                      className={cn(
                        "w-12 h-12 rounded-[4px] bg-gradient-to-br shrink-0 flex items-center justify-center shadow-sm",
                        item.gradient
                      )}
                    >
                      {item.isHeart ? (
                        <Heart className="h-5 w-5 text-white fill-white" />
                      ) : (
                        <Music className="h-5 w-5 text-white/90" />
                      )}
                    </div>
                    {!isCollapsed && (
                      <div className="min-w-0 flex-1">
                        <p
                          className={cn(
                            "text-sm font-medium truncate",
                            isActive ? "text-[#1ed760]" : "text-white"
                          )}
                        >
                          {item.name}
                        </p>
                        <p className="text-xs text-[#b3b3b3] truncate">
                          {item.subtitle}
                        </p>
                      </div>
                    )}
                  </OptimizedLink>
                );

                return (
                  <div key={item.id}>
                    {isCollapsed ? (
                      <Tooltip>
                        <TooltipTrigger asChild>{row}</TooltipTrigger>
                        <TooltipContent
                          side="right"
                          className="bg-[#282828] border-white/10 text-white"
                        >
                          <p className="font-semibold text-xs">{item.name}</p>
                          <p className="text-[11px] text-[#b3b3b3]">
                            {item.subtitle}
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      row
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </aside>
    </TooltipProvider>
  );
}
