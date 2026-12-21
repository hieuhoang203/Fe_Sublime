"use client";

import { useState } from "react";
import Link from "next/link";
import { useSongDrawer } from "@/contexts/song-drawer-context";
import { useMusicPlayer } from "@/contexts/music-player-context";
import { Button } from "@/components/ui/button";
import { Play, Heart, Music, Mic2, Disc3, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export default function UserLibrary() {
  const [activeTab, setActiveTab] = useState<
    "playlists" | "artists" | "albums" | "songs"
  >("playlists");
  const { openDrawer } = useSongDrawer();
  const { setCurrentSong, setIsPlaying } = useMusicPlayer();

  const playlists = [
    {
      id: "1",
      name: "My Favorites",
      description: "25 songs • By You",
      gradient: "from-[#1db954] to-[#064e3b]",
    },
    {
      id: "2",
      name: "Workout Mix",
      description: "18 songs • High energy",
      gradient: "from-[#e13300] to-[#7c2d12]",
    },
    {
      id: "3",
      name: "Chill Vibes",
      description: "32 songs • Relaxing beats",
      gradient: "from-[#0d73ec] to-[#1e1b4b]",
    },
    {
      id: "4",
      name: "Road Trip",
      description: "45 songs • Driving classics",
      gradient: "from-[#c026d3] to-[#4c1d95]",
    },
  ];

  const artists = [
    { id: 1, name: "John Doe", followers: "1.2M", initials: "JD", gradient: "from-[#1db954] to-[#064e3b]" },
    { id: 2, name: "Jane Smith", followers: "856K", initials: "JS", gradient: "from-[#ec4899] to-[#701a75]" },
    { id: 3, name: "Mike Johnson", followers: "2.1M", initials: "MJ", gradient: "from-[#3b82f6] to-[#1e3a8a]" },
    { id: 4, name: "Sarah Wilson", followers: "643K", initials: "SW", gradient: "from-[#f59e0b] to-[#78350f]" },
  ];

  const albums = [
    { id: 1, name: "Summer Collection", artist: "John Doe", year: "2024", gradient: "from-[#16a34a] to-[#052e16]" },
    { id: 2, name: "Night Songs", artist: "Jane Smith", year: "2024", gradient: "from-[#4f46e5] to-[#1e1b4b]" },
    { id: 3, name: "Urban Stories", artist: "Mike Johnson", year: "2023", gradient: "from-[#db2777] to-[#4c0519]" },
    { id: 4, name: "Nature Sounds", artist: "Sarah Wilson", year: "2024", gradient: "from-[#0284c7] to-[#0c4a6e]" },
  ];

  const songs = [
    {
      id: "1",
      title: "Summer Vibes",
      artist: "John Doe",
      album: "Summer Collection",
      duration: 225,
      isLiked: true,
      gradient: "from-[#1db954] to-[#064e3b]",
    },
    {
      id: "2",
      title: "Midnight Dreams",
      artist: "Jane Smith",
      album: "Night Songs",
      duration: 252,
      isLiked: false,
      gradient: "from-[#6366f1] to-[#1e1b4b]",
    },
    {
      id: "3",
      title: "City Lights",
      artist: "Mike Johnson",
      album: "Urban Stories",
      duration: 208,
      isLiked: true,
      gradient: "from-[#ec4899] to-[#4c0519]",
    },
    {
      id: "4",
      title: "Ocean Waves",
      artist: "Sarah Wilson",
      album: "Nature Sounds",
      duration: 315,
      isLiked: false,
      gradient: "from-[#0ea5e9] to-[#0c4a6e]",
    },
  ];

  return (
    <div className="px-6 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          Your Library
        </h1>
        <Button variant="spotify" size="sm" asChild>
          <Link href="/user/playlists">
            <Plus className="h-4 w-4 mr-1.5" />
            Create Playlist
          </Link>
        </Button>
      </div>

      {/* Spotify Filter Pills */}
      <div className="flex items-center gap-2">
        {(["playlists", "artists", "albums", "songs"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-3.5 py-1.5 rounded-full text-sm font-medium capitalize transition-colors",
              activeTab === tab
                ? "bg-white text-black"
                : "bg-[#232323] text-white hover:bg-[#2a2a2a]"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "playlists" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
          <Link
            href="/user/liked"
            className="col-span-2 rounded-lg bg-gradient-to-br from-[#450af5] via-[#6d5ce7] to-[#8e8ee5] p-5 flex flex-col justify-between min-h-[220px] relative group overflow-hidden"
          >
            <p className="text-sm text-white/90 line-clamp-3">
              John Doe <span className="opacity-70">Summer Vibes</span> • Jane
              Smith <span className="opacity-70">Midnight Dreams</span> • Mike
              Johnson <span className="opacity-70">City Lights</span>
            </p>
            <div>
              <h2 className="text-2xl font-extrabold text-white">Liked Songs</h2>
              <p className="text-sm text-white/85 mt-0.5">6 liked songs</p>
            </div>
            <span className="spotify-play-fab absolute bottom-4 right-4 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0">
              <Play className="h-5 w-5 fill-current ml-0.5" />
            </span>
          </Link>

          {playlists.map((p) => (
            <Link
              key={p.id}
              href={`/user/playlist/${p.id}`}
              className="group spotify-media-card flex flex-col"
            >
              <div className="relative aspect-square w-full mb-3 rounded-md overflow-hidden shadow-lg">
                <div
                  className={cn(
                    "w-full h-full bg-gradient-to-br flex items-center justify-center",
                    p.gradient
                  )}
                >
                  <Music className="h-12 w-12 text-white/85" />
                </div>
                <span className="spotify-play-fab absolute bottom-2 right-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0">
                  <Play className="h-5 w-5 fill-current ml-0.5" />
                </span>
              </div>
              <h3 className="text-sm font-bold text-white truncate">{p.name}</h3>
              <p className="text-xs text-[#b3b3b3] truncate mt-0.5">
                {p.description}
              </p>
            </Link>
          ))}
        </div>
      )}

      {activeTab === "artists" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
          {artists.map((a) => (
            <div key={a.id} className="group spotify-media-card flex flex-col">
              <div className="relative aspect-square w-full mb-3">
                <div
                  className={cn(
                    "w-full h-full rounded-full bg-gradient-to-br flex flex-col items-center justify-center shadow-lg",
                    a.gradient
                  )}
                >
                  <Mic2 className="h-8 w-8 text-white/85 mb-1" />
                  <span className="text-lg font-extrabold text-white">
                    {a.initials}
                  </span>
                </div>
                <span className="spotify-play-fab absolute bottom-2 right-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0">
                  <Play className="h-5 w-5 fill-current ml-0.5" />
                </span>
              </div>
              <h3 className="text-sm font-bold text-white truncate">{a.name}</h3>
              <p className="text-xs text-[#b3b3b3] mt-0.5">
                Artist • {a.followers}
              </p>
            </div>
          ))}
        </div>
      )}

      {activeTab === "albums" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
          {albums.map((alb) => (
            <div key={alb.id} className="group spotify-media-card flex flex-col">
              <div className="relative aspect-square w-full mb-3 rounded-md overflow-hidden shadow-lg">
                <div
                  className={cn(
                    "w-full h-full bg-gradient-to-br flex items-center justify-center",
                    alb.gradient
                  )}
                >
                  <Disc3 className="h-12 w-12 text-white/85" />
                </div>
                <span className="spotify-play-fab absolute bottom-2 right-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0">
                  <Play className="h-5 w-5 fill-current ml-0.5" />
                </span>
              </div>
              <h3 className="text-sm font-bold text-white truncate">
                {alb.name}
              </h3>
              <p className="text-xs text-[#b3b3b3] truncate mt-0.5">
                {alb.year} • {alb.artist}
              </p>
            </div>
          ))}
        </div>
      )}

      {activeTab === "songs" && (
        <div className="space-y-1">
          {songs.map((song, idx) => (
            <div
              key={song.id}
              onClick={() => {
                setCurrentSong(song);
                setIsPlaying(true);
                openDrawer(song);
              }}
              className="group flex items-center gap-4 px-4 py-2 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
            >
              <span className="w-6 text-center text-sm text-[#b3b3b3]">
                {idx + 1}
              </span>
              <div
                className={cn(
                  "w-10 h-10 rounded-[4px] bg-gradient-to-br shrink-0 flex items-center justify-center",
                  song.gradient
                )}
              >
                <Music className="h-4 w-4 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-white truncate">
                  {song.title}
                </p>
                <p className="text-xs text-[#b3b3b3] truncate">
                  {song.artist} • {song.album}
                </p>
              </div>
              <Heart
                className={cn(
                  "h-4 w-4",
                  song.isLiked
                    ? "text-[#1ed760] fill-current"
                    : "text-[#b3b3b3] opacity-0 group-hover:opacity-100"
                )}
              />
              <span className="text-xs text-[#b3b3b3] tabular-nums">
                {Math.floor(song.duration / 60)}:
                {(song.duration % 60).toString().padStart(2, "0")}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
