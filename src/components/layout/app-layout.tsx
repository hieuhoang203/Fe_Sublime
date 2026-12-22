"use client";

import { SharedSidebar } from "./shared-sidebar";
import { Header } from "./header";
import { MusicPlayer } from "@/components/ui/music-player";
import { SidebarProvider } from "@/contexts/sidebar-context";
import { ProfileProvider } from "@/contexts/profile-context";
import { SongDrawerProvider, useSongDrawer } from "@/contexts/song-drawer-context";
import { useMusicPlayer } from "@/contexts/music-player-context";
import { useAuth } from "@/contexts/auth-context";
import { AXIOS_API, SongMomentItem } from "@/api/api.service";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  X,
  Play,
  Pause,
  Heart,
  Music,
  Disc3,
  Loader2,
  Sparkles,
  Send,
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

  // Timestamped Moments state
  const [moments, setMoments] = useState<SongMomentItem[]>([]);
  const [momentText, setMomentText] = useState("");
  const [momentEmoji, setMomentEmoji] = useState("🔥");
  const [postingMoment, setPostingMoment] = useState(false);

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

  const activeSong =
    musicPlayer.currentSong ||
    drawerSong || {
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

  // Load Timestamped Moments whenever active song changes & drawer is open
  useEffect(() => {
    if (!isDrawerOpen || !activeSong?.id) return;
    AXIOS_API.INTERACTION.getMoments(activeSong.id)
      .then((res) => {
        if (res.result?.status && res.data && res.data.length > 0) {
          setMoments(res.data);
        } else {
          setMoments([
            {
              id: "demo-1",
              timestampSeconds: 18,
              emoji: "✨",
              content: "That intro chord progression hits so smoothly!",
              userName: "Minh Anh",
            },
            {
              id: "demo-2",
              timestampSeconds: 54,
              emoji: "🔥",
              content: "Drop right here is pure chills",
              userName: "HieuHV",
            },
          ]);
        }
      })
      .catch(() => {});
  }, [isDrawerOpen, activeSong?.id]);

  if ((requiresAdmin || requiresArtist) && (isLoading || !isAuthorized)) {
    return (
      <div className="h-screen w-screen bg-black text-white flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-[#1ed760]" />
        <p className="text-sm text-[#b3b3b3]">Verifying access...</p>
      </div>
    );
  }

  const handleToggleNowPlaying = () => {
    if (isDrawerOpen) {
      closeDrawer();
    } else {
      openDrawer(activeSong);
    }
  };

  const handlePostMoment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!momentText.trim() || !activeSong?.id) return;
    const ts = Math.floor(musicPlayer.currentTime || 0);
    setPostingMoment(true);
    try {
      const res = await AXIOS_API.INTERACTION.addMoment(
        activeSong.id,
        ts,
        momentText.trim(),
        momentEmoji
      );
      if (res.result?.status && res.data) {
        setMoments((prev) =>
          [...prev, res.data!].sort((a, b) => a.timestampSeconds - b.timestampSeconds)
        );
      } else {
        // Optimistic local fallback for demo tracks not in DB
        setMoments((prev) =>
          [
            ...prev,
            {
              id: Date.now().toString(),
              timestampSeconds: ts,
              content: momentText.trim(),
              emoji: momentEmoji,
              userName: user?.firstName || "You",
            },
          ].sort((a, b) => a.timestampSeconds - b.timestampSeconds)
        );
      }
      setMomentText("");
    } catch {
      setMoments((prev) =>
        [
          ...prev,
          {
            id: Date.now().toString(),
            timestampSeconds: ts,
            content: momentText.trim(),
            emoji: momentEmoji,
            userName: user?.firstName || "You",
          },
        ].sort((a, b) => a.timestampSeconds - b.timestampSeconds)
      );
      setMomentText("");
    } finally {
      setPostingMoment(false);
    }
  };

  const fmtTime = (sec: number) =>
    `${Math.floor(sec / 60)}:${Math.floor(sec % 60)
      .toString()
      .padStart(2, "0")}`;

  return (
    <div className="h-screen w-screen bg-black text-white flex flex-col overflow-hidden">
      <Header userType={userType} />

      <div className="flex-1 flex gap-2 px-2 min-h-0 overflow-hidden">
        <SharedSidebar userType={userType} />

        <main className="flex-1 bg-[#121212] rounded-lg overflow-y-auto min-w-0 relative">
          {children}
        </main>

        {/* Docked Right Spotify "Now Playing + Timestamped Moments" */}
        {isDrawerOpen && activeSong && (
          <aside className="hidden lg:flex w-[320px] xl:w-[360px] bg-[#121212] rounded-lg flex-col shrink-0 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3.5 shrink-0">
              <span className="text-sm font-bold text-white truncate">
                {activeSong.album || "Now Playing"}
              </span>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close Now Playing"
                className="w-8 h-8 rounded-full text-[#b3b3b3] hover:text-white hover:bg-[#1f1f1f] flex items-center justify-center transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-5">
              {/* Square Album Cover */}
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

              {/* Track Info */}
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
                      if (!musicPlayer.currentSong) {
                        musicPlayer.setCurrentSong(activeSong);
                      }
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

              {/* UNIQUE USP: Timestamped Moments */}
              <div className="rounded-lg bg-[#1b1b1b] border border-white/[0.06] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-[#1ed760]" />
                    Song Moments
                  </span>
                  <span className="text-[11px] font-semibold text-[#1ed760] tabular-nums">
                    @ {fmtTime(musicPlayer.currentTime)}
                  </span>
                </div>

                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {moments.map((m) => {
                    const isCurrent =
                      Math.abs(m.timestampSeconds - musicPlayer.currentTime) <= 6;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => musicPlayer.seekTo(m.timestampSeconds)}
                        className={cn(
                          "w-full text-left p-2.5 rounded-md transition-colors border",
                          isCurrent
                            ? "bg-[#1ed760]/15 border-[#1ed760]/40"
                            : "bg-white/[0.04] border-transparent hover:bg-white/[0.08]"
                        )}
                      >
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="font-bold text-white">
                            {m.emoji} {m.userName}
                          </span>
                          <span className="text-[#1ed760] font-semibold tabular-nums">
                            {fmtTime(m.timestampSeconds)}
                          </span>
                        </div>
                        <p className="text-xs text-[#d4d4d4] leading-snug">
                          {m.content}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <form onSubmit={handlePostMoment} className="space-y-2 pt-1">
                  <div className="flex items-center gap-1">
                    {["🔥", "✨", "😭", "🎧", "💚"].map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setMomentEmoji(em)}
                        className={cn(
                          "w-7 h-7 rounded-full text-sm flex items-center justify-center transition-colors",
                          momentEmoji === em
                            ? "bg-[#1ed760]/25 ring-1 ring-[#1ed760]"
                            : "bg-white/5 hover:bg-white/15"
                        )}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={momentText}
                      onChange={(e) => setMomentText(e.target.value)}
                      placeholder={`Pin thought at ${fmtTime(musicPlayer.currentTime)}...`}
                      className="flex-1 bg-[#121212] border border-white/10 focus:border-white rounded-full h-9 px-3 text-xs text-white placeholder:text-[#a7a7a7] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={postingMoment || !momentText.trim()}
                      className="w-9 h-9 rounded-full bg-[#1ed760] hover:bg-[#3be477] disabled:opacity-40 text-black flex items-center justify-center shrink-0"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </form>
              </div>

              {/* About Artist */}
              <div className="rounded-lg bg-[#1f1f1f] overflow-hidden">
                <div className="h-24 bg-gradient-to-br from-[#2d3a4b] to-[#121212] p-4 flex flex-col justify-between">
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
                <div className="p-4">
                  <p className="text-xs text-[#b3b3b3] leading-relaxed">
                    {activeSong.genre
                      ? `Featured ${activeSong.genre} artist on Sublime.`
                      : "Featured artist on Sublime."}
                  </p>
                </div>
              </div>

              {/* Lyrics */}
              {activeSong.lyrics && (
                <div className="rounded-lg bg-[#242424] p-4 space-y-2">
                  <span className="text-sm font-bold text-white block">
                    Behind the Lyrics
                  </span>
                  <p className="text-sm text-white/90 leading-relaxed whitespace-pre-line font-medium">
                    {activeSong.lyrics}
                  </p>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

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
