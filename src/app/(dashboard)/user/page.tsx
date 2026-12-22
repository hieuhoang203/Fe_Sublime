"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSongDrawer } from "@/contexts/song-drawer-context";
import { useMusicPlayer, Song } from "@/contexts/music-player-context";
import { AXIOS_API, SongItem } from "@/api/api.service";
import {
  Play,
  Pause,
  Heart,
  Clock,
  Music,
  Disc3,
  Mic2,
  Sparkles,
  Loader2,
  Radio,
} from "lucide-react";
import { cn } from "@/lib/utils";

const quickAccessItems = [
  {
    id: "liked",
    title: "Liked Songs",
    href: "/user/liked",
    gradient: "from-[#450af5] via-[#6d5ce7] to-[#c4efd9]",
    isHeart: true,
  },
  {
    id: "jam",
    title: "Live Jam Room",
    href: "/user/jam",
    gradient: "from-[#1db954] to-[#0f3d21]",
    isRadio: true,
  },
  {
    id: "dna",
    title: "Your Sound DNA",
    href: "/user/sound-dna",
    gradient: "from-[#c026d3] to-[#4c1d95]",
    isSparkles: true,
  },
  {
    id: "2",
    title: "Workout Mix",
    href: "/user/playlist/2",
    gradient: "from-[#e13300] to-[#7c2d12]",
  },
  {
    id: "3",
    title: "Chill Vibes",
    href: "/user/playlist/3",
    gradient: "from-[#0d73ec] to-[#1e1b4b]",
  },
  {
    id: "4",
    title: "Discover Weekly",
    href: "/user/playlists",
    gradient: "from-[#006450] to-[#064e3b]",
  },
];

const madeForYou = [
  {
    id: "mix-1",
    title: "Daily Mix 1",
    description: "Curated tracks tuned to your recent plays",
    gradient: "from-[#1db954] via-[#15803d] to-[#052e16]",
    badge: "01",
    href: "/user/playlist/1",
  },
  {
    id: "mix-2",
    title: "Night Drive",
    description: "Atmospheric synthwave & late-night R&B beats",
    gradient: "from-[#4f46e5] via-[#312e81] to-[#0f172a]",
    badge: "02",
    href: "/user/playlist/2",
  },
  {
    id: "mix-3",
    title: "Acoustic Chill",
    description: "Unwind with warm acoustic sessions and soft vocals",
    gradient: "from-[#d97706] via-[#92400e] to-[#451a03]",
    badge: "03",
    href: "/user/playlist/3",
  },
  {
    id: "mix-4",
    title: "Urban Focus",
    description: "Deep hip-hop instrumentals for flow state",
    gradient: "from-[#db2777] via-[#831843] to-[#2e1065]",
    badge: "04",
    href: "/user/playlist/4",
  },
  {
    id: "mix-5",
    title: "Your Sound DNA",
    description: "Explore your real-time listening genome & share card",
    gradient: "from-[#0284c7] via-[#1e3a8a] to-[#0f172a]",
    badge: "DNA",
    href: "/user/sound-dna",
  },
];

const fallbackTracks: Song[] = [
  {
    id: "demo-1",
    title: "Summer Vibes",
    artist: "John Doe",
    album: "Summer Collection",
    duration: 225,
    coverUrl: "",
    isLiked: false,
    genre: "Pop",
    lyrics:
      "Summer vibes are calling me\nTo the beach where I want to be\nWaves are crashing on the shore\nThis is what I'm living for",
  },
  {
    id: "demo-2",
    title: "Midnight Dreams",
    artist: "Jane Smith",
    album: "Night Songs",
    duration: 252,
    coverUrl: "",
    isLiked: true,
    genre: "R&B",
    lyrics:
      "In the midnight hour\nWhen the world is still\nI close my eyes and dream\nOf a love that's real",
  },
];

function mapApiSong(item: SongItem): Song {
  return {
    id: item.id,
    title: item.name,
    artist: item.artistName || "Unknown Artist",
    album: item.albumName || "Single",
    duration: item.duration || 180,
    audioUrl: item.audio,
    coverUrl: item.avatar || "",
    genre: item.genreName,
    lyrics: item.lyrics,
    releaseDate: item.releaseDate,
  };
}

export default function UserDashboard() {
  const { openDrawer } = useSongDrawer();
  const { currentSong, isPlaying, playSong } = useMusicPlayer();
  const [activeFilter, setActiveFilter] = useState<"All" | "Music" | "Focus">(
    "All"
  );
  const [tracks, setTracks] = useState<Song[]>(fallbackTracks);

  // Mood Prompt DJ state
  const [moodPrompt, setMoodPrompt] = useState("");
  const [moodLoading, setMoodLoading] = useState(false);
  const [moodTitle, setMoodTitle] = useState<string | null>(null);

  useEffect(() => {
    AXIOS_API.SONG.getPublicApproved()
      .then((res) => {
        if (res.result?.status && res.data && res.data.length > 0) {
          setTracks(res.data.map(mapApiSong));
        }
      })
      .catch(() => {});
  }, []);

  const handleMoodGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!moodPrompt.trim()) return;
    setMoodLoading(true);
    try {
      const res = await AXIOS_API.INTERACTION.moodPlaylist(moodPrompt.trim());
      if (res.result?.status && res.data) {
        setMoodTitle(res.data.title);
        if (res.data.tracks.length > 0) {
          const mapped = res.data.tracks.map(mapApiSong);
          setTracks(mapped);
          playSong(mapped[0], mapped);
          openDrawer(mapped[0]);
        }
      }
    } catch {
      setMoodTitle(`Mood Mix: ${moodPrompt.trim()}`);
    } finally {
      setMoodLoading(false);
    }
  };

  const formatDuration = (sec: number) =>
    `${Math.floor((sec || 0) / 60)}:${((sec || 0) % 60)
      .toString()
      .padStart(2, "0")}`;

  return (
    <div className="min-h-full bg-gradient-to-b from-[#1e4631]/60 via-[#121212] to-[#121212] bg-[length:100%_340px] bg-no-repeat px-6 py-5 space-y-8">
      {/* Category Pills + Mood Prompt DJ */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(["All", "Music", "Focus"] as const).map((pill) => (
            <button
              key={pill}
              type="button"
              onClick={() => setActiveFilter(pill)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors",
                activeFilter === pill
                  ? "bg-white text-black"
                  : "bg-white/10 text-white hover:bg-white/20"
              )}
            >
              {pill}
            </button>
          ))}
        </div>

        {/* UNIQUE USP: Instant Mood Prompt DJ */}
        <form
          onSubmit={handleMoodGenerate}
          className="flex items-center bg-[#181818]/90 border border-white/10 focus-within:border-[#1ed760] rounded-full h-10 pl-3.5 pr-1.5 gap-2 w-full sm:w-auto sm:min-w-[340px] transition-colors"
        >
          <Sparkles className="h-4 w-4 text-[#1ed760] shrink-0" />
          <input
            type="text"
            value={moodPrompt}
            onChange={(e) => setMoodPrompt(e.target.value)}
            placeholder="Describe your mood... (e.g. rainy night chill)"
            className="flex-1 bg-transparent text-xs text-white placeholder:text-[#b3b3b3] focus:outline-none"
          />
          <button
            type="submit"
            disabled={moodLoading}
            className="px-3.5 py-1.5 rounded-full bg-[#1ed760] hover:bg-[#3be477] text-black text-xs font-bold transition-colors shrink-0"
          >
            {moodLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              "Mix"
            )}
          </button>
        </form>
      </div>

      {/* Spotify Quick-Access 2x3 Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {quickAccessItems.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="group flex items-center bg-white/[0.08] hover:bg-white/[0.18] rounded-[4px] overflow-hidden h-14 transition-colors duration-200 relative pr-3"
          >
            <div
              className={cn(
                "w-14 h-14 bg-gradient-to-br shrink-0 flex items-center justify-center shadow-md",
                item.gradient
              )}
            >
              {item.isHeart ? (
                <Heart className="h-6 w-6 text-white fill-white" />
              ) : item.isRadio ? (
                <Radio className="h-6 w-6 text-white" />
              ) : item.isSparkles ? (
                <Sparkles className="h-6 w-6 text-white" />
              ) : (
                <Music className="h-6 w-6 text-white/90" />
              )}
            </div>
            <span className="font-bold text-sm text-white px-3.5 truncate flex-1">
              {item.title}
            </span>
            <span className="w-10 h-10 rounded-full bg-[#1ed760] hover:bg-[#3be477] text-black flex items-center justify-center shadow-[0_8px_16px_rgba(0,0,0,0.45)] opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 shrink-0">
              <Play className="h-4 w-4 fill-current ml-0.5" />
            </span>
          </Link>
        ))}
      </section>

      {/* Made For You Shelf */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold tracking-tight text-white">
            Made For You
          </h2>
          <Link
            href="/user/playlists"
            className="text-xs font-bold text-[#b3b3b3] hover:underline"
          >
            Show all
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
          {madeForYou.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="group spotify-media-card flex flex-col"
            >
              <div className="relative aspect-square w-full mb-3 rounded-md overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.5)]">
                <div
                  className={cn(
                    "w-full h-full bg-gradient-to-br p-4 flex flex-col justify-between",
                    item.gradient
                  )}
                >
                  <Disc3 className="h-6 w-6 text-white/80" />
                  <span className="text-2xl font-black tracking-tight text-white/95">
                    {item.badge}
                  </span>
                </div>
                <span className="spotify-play-fab absolute bottom-2 right-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0">
                  <Play className="h-5 w-5 fill-current ml-0.5" />
                </span>
              </div>
              <h3 className="text-sm font-bold text-white truncate mb-1">
                {item.title}
              </h3>
              <p className="text-xs text-[#b3b3b3] line-clamp-2 leading-relaxed">
                {item.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Live Streamable Tracks from Backend/Cloudinary */}
      <section className="space-y-3 pb-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              {moodTitle || "Trending on Sublime"}
            </h2>
            {moodTitle && (
              <button
                type="button"
                onClick={() => {
                  setMoodTitle(null);
                  setMoodPrompt("");
                }}
                className="text-xs text-[#1ed760] hover:underline mt-0.5"
              >
                Clear mood filter
              </button>
            )}
          </div>
          <span className="text-xs text-[#b3b3b3]">
            Click any track to stream with Audio FX & Moments
          </span>
        </div>

        <div>
          <div className="grid grid-cols-[32px_1fr_1fr_64px] items-center gap-4 px-4 py-2 border-b border-white/10 text-xs font-medium text-[#b3b3b3] uppercase tracking-wider">
            <span className="text-center">#</span>
            <span>Title</span>
            <span className="hidden md:block">Album / Genre</span>
            <span className="flex justify-end">
              <Clock className="h-4 w-4" />
            </span>
          </div>

          <div className="mt-2 space-y-0.5">
            {tracks.map((song, idx) => {
              const isActive = currentSong?.id === song.id;
              return (
                <div
                  key={song.id}
                  onClick={() => {
                    playSong(song, tracks);
                    openDrawer(song);
                  }}
                  className="group grid grid-cols-[32px_1fr_1fr_64px] items-center gap-4 px-4 py-2 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-center w-8">
                    <span
                      className={cn(
                        "text-sm group-hover:hidden",
                        isActive ? "text-[#1ed760] font-bold" : "text-[#b3b3b3]"
                      )}
                    >
                      {idx + 1}
                    </span>
                    <span className="hidden group-hover:flex text-white">
                      {isActive && isPlaying ? (
                        <Pause className="h-4 w-4 fill-current text-[#1ed760]" />
                      ) : (
                        <Play className="h-4 w-4 fill-current" />
                      )}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-[4px] bg-gradient-to-br from-[#1db954] to-[#064e3b] overflow-hidden shrink-0 flex items-center justify-center">
                      {song.coverUrl ? (
                        <img
                          src={song.coverUrl}
                          alt={song.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Music className="h-4 w-4 text-white/90" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p
                        className={cn(
                          "text-sm font-medium truncate",
                          isActive ? "text-[#1ed760]" : "text-white"
                        )}
                      >
                        {song.title}
                      </p>
                      <p className="text-xs text-[#b3b3b3] group-hover:text-white truncate">
                        {song.artist}
                      </p>
                    </div>
                  </div>

                  <span className="hidden md:block text-sm text-[#b3b3b3] group-hover:text-white truncate">
                    {song.genre ? `${song.album} • ${song.genre}` : song.album}
                  </span>

                  <div className="flex items-center justify-end gap-3">
                    <Heart
                      className={cn(
                        "h-4 w-4 transition-opacity",
                        song.isLiked
                          ? "text-[#1ed760] fill-current opacity-100"
                          : "text-[#b3b3b3] opacity-0 group-hover:opacity-100"
                      )}
                    />
                    <span className="text-xs text-[#b3b3b3] tabular-nums">
                      {formatDuration(song.duration)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
