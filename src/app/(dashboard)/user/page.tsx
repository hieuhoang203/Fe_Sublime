"use client";

import { useState } from "react";
import Link from "next/link";
import { useSongDrawer } from "@/contexts/song-drawer-context";
import { useMusicPlayer } from "@/contexts/music-player-context";
import { Play, Pause, Heart, Clock, Music, Disc3, Mic2 } from "lucide-react";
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
    id: "1",
    title: "My Favorites",
    href: "/user/playlist/1",
    gradient: "from-[#1db954] to-[#0f3d21]",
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
    gradient: "from-[#8400e7] to-[#3b0764]",
  },
  {
    id: "5",
    title: "Release Radar",
    href: "/user/playlists",
    gradient: "from-[#006450] to-[#064e3b]",
  },
];

const madeForYou = [
  {
    id: "mix-1",
    title: "Daily Mix 1",
    description: "John Doe, Jane Smith, Mike Johnson and more",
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
    title: "Discover Weekly",
    description: "Your weekly mixtape of fresh music. Enjoy new picks.",
    gradient: "from-[#0284c7] via-[#1e3a8a] to-[#0f172a]",
    badge: "DW",
    href: "/user/playlists",
  },
];

const popularArtists = [
  {
    id: "a1",
    name: "John Doe",
    role: "Artist",
    initials: "JD",
    gradient: "from-[#1db954] to-[#064e3b]",
  },
  {
    id: "a2",
    name: "Jane Smith",
    role: "Artist",
    initials: "JS",
    gradient: "from-[#ec4899] to-[#701a75]",
  },
  {
    id: "a3",
    name: "Mike Johnson",
    role: "Artist",
    initials: "MJ",
    gradient: "from-[#3b82f6] to-[#1e3a8a]",
  },
  {
    id: "a4",
    name: "Sarah Wilson",
    role: "Artist",
    initials: "SW",
    gradient: "from-[#f59e0b] to-[#78350f]",
  },
  {
    id: "a5",
    name: "Alex Rivera",
    role: "Artist",
    initials: "AR",
    gradient: "from-[#8b5cf6] to-[#3b0764]",
  },
];

const recentlyPlayed = [
  {
    id: "1",
    title: "Summer Vibes",
    artist: "John Doe",
    album: "Summer Collection",
    duration: 225,
    coverUrl: "",
    isLiked: false,
    releaseDate: "2024-06-15",
    genre: "Pop",
    playCount: 1250000,
    gradient: "from-[#1db954] to-[#064e3b]",
    lyrics:
      "Summer vibes are calling me\nTo the beach where I want to be\nWaves are crashing on the shore\nThis is what I'm living for",
  },
  {
    id: "2",
    title: "Midnight Dreams",
    artist: "Jane Smith",
    album: "Night Songs",
    duration: 252,
    coverUrl: "",
    isLiked: true,
    releaseDate: "2024-05-20",
    genre: "R&B",
    playCount: 890000,
    gradient: "from-[#6366f1] to-[#1e1b4b]",
    lyrics:
      "In the midnight hour\nWhen the world is still\nI close my eyes and dream\nOf a love that's real",
  },
  {
    id: "3",
    title: "City Lights",
    artist: "Mike Johnson",
    album: "Urban Stories",
    duration: 208,
    coverUrl: "",
    isLiked: false,
    releaseDate: "2024-04-10",
    genre: "Hip-Hop",
    playCount: 2100000,
    gradient: "from-[#ec4899] to-[#4c0519]",
    lyrics:
      "City lights shining bright\nIn the urban jungle tonight\nConcrete dreams and neon signs\nThis is where my story begins",
  },
  {
    id: "4",
    title: "Ocean Waves",
    artist: "Sarah Wilson",
    album: "Nature Sounds",
    duration: 315,
    coverUrl: "",
    isLiked: true,
    releaseDate: "2024-03-25",
    genre: "Ambient",
    playCount: 450000,
    gradient: "from-[#0ea5e9] to-[#0c4a6e]",
    lyrics:
      "Ocean waves crash against the shore\nNature's symphony forevermore\nIn the rhythm of the sea\nI find my peace and harmony",
  },
];

export default function UserDashboard() {
  const { openDrawer } = useSongDrawer();
  const { currentSong, isPlaying, setCurrentSong, setIsPlaying, playPause } =
    useMusicPlayer();
  const [activeFilter, setActiveFilter] = useState<"All" | "Music" | "Podcasts">(
    "All"
  );

  const handlePlaySong = (song: (typeof recentlyPlayed)[0]) => {
    if (currentSong?.id === song.id) {
      playPause();
    } else {
      setCurrentSong(song);
      setIsPlaying(true);
    }
    openDrawer(song);
  };

  const formatDuration = (sec: number) =>
    `${Math.floor(sec / 60)}:${(sec % 60).toString().padStart(2, "0")}`;

  return (
    <div className="min-h-full bg-gradient-to-b from-[#1e4631]/60 via-[#121212] to-[#121212] bg-[length:100%_340px] bg-no-repeat px-6 py-5 space-y-8">
      {/* Category Pills */}
      <div className="flex items-center gap-2">
        {(["All", "Music", "Podcasts"] as const).map((pill) => (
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
          <h2 className="text-2xl font-bold tracking-tight text-white hover:underline cursor-pointer">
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

      {/* Popular Artists Shelf (Circular Avatars) */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold tracking-tight text-white hover:underline cursor-pointer">
            Popular artists
          </h2>
          <Link
            href="/user/library"
            className="text-xs font-bold text-[#b3b3b3] hover:underline"
          >
            Show all
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
          {popularArtists.map((artist) => (
            <div
              key={artist.id}
              className="group spotify-media-card flex flex-col"
            >
              <div className="relative aspect-square w-full mb-3">
                <div
                  className={cn(
                    "w-full h-full rounded-full bg-gradient-to-br flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.5)]",
                    artist.gradient
                  )}
                >
                  <div className="flex flex-col items-center">
                    <Mic2 className="h-8 w-8 text-white/85 mb-1" />
                    <span className="text-lg font-extrabold text-white">
                      {artist.initials}
                    </span>
                  </div>
                </div>
                <span className="spotify-play-fab absolute bottom-2 right-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0">
                  <Play className="h-5 w-5 fill-current ml-0.5" />
                </span>
              </div>
              <h3 className="text-sm font-bold text-white truncate">
                {artist.name}
              </h3>
              <p className="text-xs text-[#b3b3b3] mt-0.5">{artist.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recently Played Tracklist Table */}
      <section className="space-y-3 pb-4">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold tracking-tight text-white">
            Recently played
          </h2>
        </div>

        <div>
          {/* Table Header */}
          <div className="grid grid-cols-[32px_1fr_1fr_64px] items-center gap-4 px-4 py-2 border-b border-white/10 text-xs font-medium text-[#b3b3b3] uppercase tracking-wider">
            <span className="text-center">#</span>
            <span>Title</span>
            <span className="hidden md:block">Album</span>
            <span className="flex justify-end">
              <Clock className="h-4 w-4" />
            </span>
          </div>

          {/* Track Rows */}
          <div className="mt-2 space-y-0.5">
            {recentlyPlayed.map((song, idx) => {
              const isActive = currentSong?.id === song.id;
              return (
                <div
                  key={song.id}
                  onClick={() => handlePlaySong(song)}
                  className="group grid grid-cols-[32px_1fr_1fr_64px] items-center gap-4 px-4 py-2 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
                >
                  {/* Track Index / Hover Play */}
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

                  {/* Cover + Title + Artist */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={cn(
                        "w-10 h-10 rounded-[4px] bg-gradient-to-br shrink-0 flex items-center justify-center",
                        song.gradient
                      )}
                    >
                      <Music className="h-4 w-4 text-white/90" />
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

                  {/* Album */}
                  <span className="hidden md:block text-sm text-[#b3b3b3] group-hover:text-white truncate">
                    {song.album}
                  </span>

                  {/* Like + Duration */}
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
