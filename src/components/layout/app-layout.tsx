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
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArtistLinks } from "@/components/ui/artist-links";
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
  Mic2,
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
  const [followedArtistsMap, setFollowedArtistsMap] = useState<Record<string, boolean>>({});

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

  const activeSong = musicPlayer.currentSong || drawerSong || null;

  // Load real Timestamped Moments whenever active song changes & drawer is open
  useEffect(() => {
    if (!isDrawerOpen || !activeSong?.id) {
      setMoments([]);
      return;
    }
    AXIOS_API.INTERACTION.getMoments(activeSong.id)
      .then((res) => {
        if (res.result?.status && res.data) {
          setMoments(res.data);
        } else {
          setMoments([]);
        }
      })
      .catch(() => setMoments([]));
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
    } else if (activeSong) {
      openDrawer(activeSong);
    }
  };

  const handlePostMoment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!momentText.trim() || !activeSong?.id || !isAuthenticated) return;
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
          [...prev, res.data!].sort(
            (a, b) => a.timestampSeconds - b.timestampSeconds
          )
        );
        setMomentText("");
      }
    } finally {
      setPostingMoment(false);
    }
  };

  const fmtTime = (sec: number) =>
    `${Math.floor(sec / 60)}:${Math.floor(sec % 60)
      .toString()
      .padStart(2, "0")}`;

  return (
    <div className="h-[100dvh] w-full bg-black text-white flex flex-col overflow-hidden">
      <Header userType={userType} />

      <div className="flex-1 flex gap-1.5 sm:gap-2 px-1.5 sm:px-2 min-h-0 overflow-hidden relative">
        <SharedSidebar userType={userType} />

        <main className="flex-1 bg-[#121212] rounded-lg overflow-y-auto overflow-x-hidden min-w-0 relative">
          {children}
        </main>

        {/* Responsive Right Spotify "Now Playing + Timestamped Moments" (Slide-over on mobile/tablet, Docked on lg+) */}
        {isDrawerOpen && activeSong && (
          <>
            <div
              onClick={closeDrawer}
              className="fixed inset-0 bg-black/70 backdrop-blur-[2px] z-40 lg:hidden"
            />
            <aside className="fixed inset-y-0 right-0 z-50 w-full max-w-[360px] lg:static lg:z-auto lg:w-[320px] xl:w-[360px] bg-[#121212] lg:rounded-lg border-l border-white/10 lg:border-0 flex flex-col shrink-0 overflow-hidden shadow-2xl lg:shadow-none">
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
                  <div className="text-sm text-[#b3b3b3] truncate">
                    <ArtistLinks
                      artists={activeSong.artists}
                      fallbackName={activeSong.artist}
                    />
                  </div>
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

              {/* Spotify-style Credits / Participating Artists */}
              <div className="rounded-lg bg-[#1f1f1f] overflow-hidden">
                <div className="px-4 pt-4 pb-2 flex items-center justify-between">
                  <span className="text-sm font-bold text-white">
                    {activeSong.artists && activeSong.artists.length > 1
                      ? "Credits & Artists"
                      : "About the artist"}
                  </span>
                  <Disc3 className="h-4 w-4 text-[#1ed760]" />
                </div>

                {activeSong.artists && activeSong.artists.length > 0 ? (
                  <div className="px-4 pb-4 space-y-3 pt-1">
                    {activeSong.artists.map((credit) => {
                      const isFollowed = Boolean(followedArtistsMap[credit.id]);
                      return (
                        <div
                          key={credit.id}
                          className="flex items-center justify-between gap-3"
                        >
                          <Link
                            href={`/user/artist/${credit.id}`}
                            className="flex items-center gap-2.5 min-w-0 group"
                          >
                            <div className="w-9 h-9 rounded-full bg-[#282828] overflow-hidden shrink-0 flex items-center justify-center">
                              {credit.avatar ? (
                                <img
                                  src={credit.avatar}
                                  alt={credit.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <Mic2 className="h-4 w-4 text-[#1ed760]" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-white truncate group-hover:underline">
                                {credit.name}
                              </p>
                              <p className="text-[11px] text-[#b3b3b3]">
                                {credit.artistRole === "FEAT"
                                  ? "Featured Artist"
                                  : "Main Artist"}
                              </p>
                            </div>
                          </Link>
                          {isAuthenticated && user?.id !== credit.id && (
                            <button
                              type="button"
                              onClick={async () => {
                                const res = await AXIOS_API.INTERACTION.toggleFollow(
                                  credit.id
                                ).catch(() => null);
                                if (res?.result?.status && res.data) {
                                  setFollowedArtistsMap((prev) => ({
                                    ...prev,
                                    [credit.id]: res.data!.following,
                                  }));
                                }
                              }}
                              className={cn(
                                "px-3 py-1 rounded-full text-xs font-bold transition-colors shrink-0 border",
                                isFollowed
                                  ? "border-[#1ed760] text-[#1ed760] bg-[#1ed760]/10"
                                  : "border-white/30 text-white hover:border-white"
                              )}
                            >
                              {isFollowed ? "Following" : "Follow"}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="px-4 pb-4 space-y-1">
                    <p className="text-base font-bold text-white">
                      {activeSong.artist}
                    </p>
                    <p className="text-xs text-[#b3b3b3] leading-relaxed">
                      {activeSong.genre
                        ? `Featured ${activeSong.genre} artist on Sublime.`
                        : "Featured artist on Sublime."}
                    </p>
                  </div>
                )}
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
          </>
        )}
      </div>

      <MusicPlayer
        currentSong={activeSong || undefined}
        isPlaying={musicPlayer.isPlaying}
        volume={musicPlayer.volume}
        isMuted={musicPlayer.isMuted}
        isShuffled={musicPlayer.isShuffled}
        repeatMode={musicPlayer.repeatMode}
        isNowPlayingOpen={isDrawerOpen}
        onPlayPause={() => {
          if (!activeSong) return;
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
