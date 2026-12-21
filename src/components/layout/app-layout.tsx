"use client";

import { SharedSidebar } from "./shared-sidebar";
import { Header } from "./header";
import { MusicPlayer } from "@/components/ui/music-player";
import { SidebarProvider } from "@/contexts/sidebar-context";
import { ProfileProvider } from "@/contexts/profile-context";
import { SongDrawerProvider, useSongDrawer } from "@/contexts/song-drawer-context";
import { useMusicPlayer } from "@/contexts/music-player-context";
import { useAuth } from "@/contexts/auth-context";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import {
  X,
  Play,
  Pause,
  Heart,
  MoreHorizontal,
  Music,
  Disc3,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AppLayoutProps {
  children: React.ReactNode;
}

function getUserTypeFromPath(pathname: string): "admin" | "artist" | "user" {
  if (pathname.startsWith("/admin")) return "admin";
  if (pathname.startsWith("/artist")) return "artist";
  return "user";
}

function AppLayoutContent({
  children,
  userType,
}: AppLayoutProps & { userType: "admin" | "artist" | "user" }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading } = useAuth();
  const musicPlayer = useMusicPlayer();
  const {
    isOpen: isDrawerOpen,
    currentSong: drawerSong,
    openDrawer,
    closeDrawer,
  } = useSongDrawer();

  // Route Guard for protected workspaces (/admin/* and /artist/*)
  const requiresAdmin = pathname.startsWith("/admin");
  const requiresArtist = pathname.startsWith("/artist");
  const isAuthorized = requiresAdmin
    ? isAuthenticated && user?.role === "ADMIN"
    : requiresArtist
    ? isAuthenticated && (user?.role === "ARTIST" || user?.role === "ADMIN")
    : true;

  useEffect(() => {
    if (isLoading) return;
    if (requiresAdmin && !isAuthorized) {
      router.replace("/admin/login");
    } else if (requiresArtist && !isAuthorized) {
      router.replace("/login");
    }
  }, [isLoading, requiresAdmin, requiresArtist, isAuthorized, router]);

  if ((requiresAdmin || requiresArtist) && (isLoading || !isAuthorized)) {
    return (
      <div className="h-screen w-screen bg-black text-white flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-[#1ed760]" />
        <p className="text-sm text-[#b3b3b3]">Verifying access...</p>
      </div>
    );
  }

  const activeSong = drawerSong || musicPlayer.currentSong || {
    id: "1",
    title: "Summer Vibes",
    artist: "John Doe",
    album: "Summer Collection",
    duration: 225,
    coverUrl: "",
    isLiked: true,
    genre: "Pop",
    playCount: 1250000,
    lyrics:
      "Summer vibes are calling me\nTo the beach where I want to be\nWaves are crashing on the shore\nThis is what I'm living for",
  };

  const handleToggleNowPlaying = () => {
    if (isDrawerOpen) {
      closeDrawer();
    } else {
      openDrawer(activeSong);
    }
  };

  const formatPlayCount = (count?: number) => {
    if (!count) return "1.2M";
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  return (
    <div className="h-screen w-screen bg-black text-white flex flex-col overflow-hidden">
      {/* Row 1: Global Spotify Top Bar */}
      <Header userType={userType} />

      {/* Row 2: 3-Pane Floating Rounded Panels */}
      <div className="flex-1 flex gap-2 px-2 min-h-0 overflow-hidden">
        {/* Left Pane: Library / Workspace Sidebar */}
        <SharedSidebar userType={userType} />

        {/* Center Pane: Main Scrollable Content */}
        <main className="flex-1 bg-[#121212] rounded-lg overflow-y-auto min-w-0 relative">
          {children}
        </main>

        {/* Right Pane: Docked Spotify "Now Playing View" */}
        {isDrawerOpen && activeSong && (
          <aside className="hidden lg:flex w-[320px] xl:w-[350px] bg-[#121212] rounded-lg flex-col shrink-0 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3.5 shrink-0">
              <span className="text-sm font-bold text-white truncate">
                {activeSong.album || "Now Playing"}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  className="w-8 h-8 rounded-full text-[#b3b3b3] hover:text-white hover:bg-[#1f1f1f] flex items-center justify-center transition-colors"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Close Now Playing"
                  className="w-8 h-8 rounded-full text-[#b3b3b3] hover:text-white hover:bg-[#1f1f1f] flex items-center justify-center transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-5">
              <div className="aspect-square w-full rounded-lg overflow-hidden bg-gradient-to-br from-[#1db954] via-[#134e4a] to-[#121212] flex items-center justify-center shadow-xl">
                {activeSong.coverUrl ? (
                  <img
                    src={activeSong.coverUrl}
                    alt={activeSong.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Music className="h-20 w-20 text-white/80" />
                )}
              </div>

              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-xl font-bold text-white truncate">
                    {activeSong.title}
                  </h3>
                  <p className="text-sm text-[#b3b3b3] truncate">
                    {activeSong.artist}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      musicPlayer.setCurrentSong(activeSong);
                      musicPlayer.playPause();
                    }}
                    className="w-9 h-9 rounded-full bg-[#1ed760] hover:bg-[#3be477] text-black flex items-center justify-center transition-transform hover:scale-105"
                  >
                    {musicPlayer.isPlaying ? (
                      <Pause className="h-4 w-4 fill-current" />
                    ) : (
                      <Play className="h-4 w-4 fill-current ml-0.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={musicPlayer.toggleLike}
                    className={cn(
                      "w-9 h-9 rounded-full flex items-center justify-center transition-colors",
                      activeSong.isLiked
                        ? "text-[#1ed760]"
                        : "text-[#b3b3b3] hover:text-white"
                    )}
                  >
                    <Heart
                      className={cn(
                        "h-5 w-5",
                        activeSong.isLiked && "fill-current"
                      )}
                    />
                  </button>
                </div>
              </div>

              <div className="rounded-lg bg-[#1f1f1f] overflow-hidden">
                <div className="h-28 bg-gradient-to-br from-[#2d3a4b] to-[#121212] p-4 flex flex-col justify-between">
                  <span className="text-xs font-bold text-white">
                    About the artist
                  </span>
                  <div className="flex items-center gap-2">
                    <Disc3 className="h-5 w-5 text-[#1ed760]" />
                    <span className="text-base font-bold text-white">
                      {activeSong.artist}
                    </span>
                  </div>
                </div>
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-[#b3b3b3]">
                      {formatPlayCount(activeSong.playCount)} monthly listeners
                    </span>
                    <button
                      type="button"
                      className="px-3.5 py-1 rounded-full border border-[#727272] hover:border-white text-xs font-bold text-white transition-colors"
                    >
                      Follow
                    </button>
                  </div>
                  <p className="text-xs text-[#b3b3b3] leading-relaxed">
                    {activeSong.genre
                      ? `Featured ${activeSong.genre} artist on Sublime. Explore albums, curated playlists, and latest releases.`
                      : "Featured artist on Sublime."}
                  </p>
                </div>
              </div>

              {activeSong.lyrics && (
                <div className="rounded-lg bg-[#242424] p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">Lyrics</span>
                    <span className="text-[11px] font-semibold text-[#b3b3b3] uppercase tracking-wider">
                      Preview
                    </span>
                  </div>
                  <p className="text-sm text-white/90 leading-relaxed whitespace-pre-line font-medium">
                    {activeSong.lyrics}
                  </p>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Row 3: Bottom Spotify Player Bar */}
      <MusicPlayer
        currentSong={activeSong}
        isPlaying={musicPlayer.isPlaying}
        volume={musicPlayer.volume}
        isMuted={musicPlayer.isMuted}
        isShuffled={musicPlayer.isShuffled}
        repeatMode={musicPlayer.repeatMode}
        isNowPlayingOpen={isDrawerOpen}
        onPlayPause={() => {
          if (!musicPlayer.currentSong) {
            musicPlayer.setCurrentSong(activeSong);
          }
          musicPlayer.playPause();
        }}
        onSkipNext={musicPlayer.skipNext}
        onSkipPrevious={musicPlayer.skipPrevious}
        onVolumeChange={musicPlayer.setVolume}
        onMuteToggle={musicPlayer.toggleMute}
        onShuffleToggle={musicPlayer.toggleShuffle}
        onRepeatToggle={musicPlayer.toggleRepeat}
        onLikeToggle={musicPlayer.toggleLike}
        onSeek={musicPlayer.seekTo}
        onExpand={handleToggleNowPlaying}
        onQueueToggle={handleToggleNowPlaying}
        onNowPlayingToggle={handleToggleNowPlaying}
      />
    </div>
  );
}

export function AppLayout({ children }: AppLayoutProps) {
  const pathname = usePathname();
  const userType = useMemo(() => getUserTypeFromPath(pathname), [pathname]);

  return (
    <ProfileProvider userType={userType}>
      <SidebarProvider>
        <SongDrawerProvider>
          <AppLayoutContent userType={userType}>{children}</AppLayoutContent>
        </SongDrawerProvider>
      </SidebarProvider>
    </ProfileProvider>
  );
}
