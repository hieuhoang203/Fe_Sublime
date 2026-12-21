"use client";

import { useState } from "react";
import { useSongDrawer } from "@/contexts/song-drawer-context";
import { useMusicPlayer } from "@/contexts/music-player-context";
import { Search, Play, Heart, Music, Mic2, Disc3, X } from "lucide-react";
import { cn } from "@/lib/utils";

const browseCategories = [
  { name: "Pop", bg: "bg-[#148a08]", accent: "from-[#22c55e] to-[#14532d]" },
  { name: "Hip-Hop", bg: "bg-[#bc5900]", accent: "from-[#f97316] to-[#7c2d12]" },
  { name: "Rock", bg: "bg-[#e91429]", accent: "from-[#ef4444] to-[#7f1d1d]" },
  { name: "Electronic", bg: "bg-[#0d73ec]", accent: "from-[#38bdf8] to-[#1e3a8a]" },
  { name: "R&B", bg: "bg-[#dc148c]", accent: "from-[#ec4899] to-[#831843]" },
  { name: "Indie", bg: "bg-[#e13300]", accent: "from-[#fb923c] to-[#9a3412]" },
  { name: "Jazz", bg: "bg-[#477d95]", accent: "from-[#67e8f9] to-[#164e63]" },
  { name: "Classical", bg: "bg-[#7d4b32]", accent: "from-[#d97706] to-[#451a03]" },
  { name: "Chill", bg: "bg-[#503750]", accent: "from-[#c084fc] to-[#3b0764]" },
  { name: "Workout", bg: "bg-[#777777]", accent: "from-[#a3a3a3] to-[#262626]" },
  { name: "Focus", bg: "bg-[#1e3264]", accent: "from-[#60a5fa] to-[#172554]" },
  { name: "Mood", bg: "bg-[#8d67ab]", accent: "from-[#e879f9] to-[#4c1d95]" },
];

const mockSongs = [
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
];

const mockArtists = [
  { id: "1", name: "John Doe", initials: "JD", gradient: "from-[#1db954] to-[#064e3b]" },
  { id: "2", name: "Jane Smith", initials: "JS", gradient: "from-[#ec4899] to-[#701a75]" },
  { id: "3", name: "Mike Johnson", initials: "MJ", gradient: "from-[#3b82f6] to-[#1e3a8a]" },
];

export default function UserSearch() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "songs" | "artists">("all");
  const { openDrawer } = useSongDrawer();
  const { setCurrentSong, setIsPlaying } = useMusicPlayer();

  const filteredSongs = mockSongs.filter(
    (s) =>
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.genre.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handlePlay = (song: (typeof mockSongs)[0]) => {
    setCurrentSong(song);
    setIsPlaying(true);
    openDrawer(song);
  };

  return (
    <div className="px-6 py-6 space-y-6">
      {/* Inline Search Bar */}
      <div className="max-w-lg relative flex items-center bg-[#242424] hover:bg-[#2a2a2a] focus-within:ring-2 focus-within:ring-white rounded-full h-12 px-4 transition-all">
        <Search className="h-5 w-5 text-[#b3b3b3] shrink-0 mr-3" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="What do you want to play?"
          className="w-full bg-transparent text-sm text-white placeholder:text-[#b3b3b3] focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="text-[#b3b3b3] hover:text-white ml-2"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Browse All (When query is empty) */}
      {!searchQuery.trim() ? (
        <section className="space-y-4">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Browse all
          </h1>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {browseCategories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => setSearchQuery(cat.name)}
                className={cn(
                  "relative aspect-[16/10] rounded-lg overflow-hidden p-4 text-left transition-transform duration-150 hover:brightness-110",
                  cat.bg
                )}
              >
                <span className="text-xl font-extrabold text-white tracking-tight block relative z-10">
                  {cat.name}
                </span>
                {/* Iconic Spotify rotated bottom-right artwork tile */}
                <div
                  className={cn(
                    "absolute -bottom-2 -right-3 w-24 h-24 rounded-md bg-gradient-to-br rotate-[25deg] shadow-[0_6px_16px_rgba(0,0,0,0.45)] flex items-center justify-center",
                    cat.accent
                  )}
                >
                  <Disc3 className="h-10 w-10 text-white/80" />
                </div>
              </button>
            ))}
          </div>
        </section>
      ) : (
        <div className="space-y-6">
          {/* Filter Pills */}
          <div className="flex items-center gap-2">
            {(["all", "songs", "artists"] as const).map((tab) => (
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

          {/* Top Result + Songs Split (Authentic Spotify Search Layout) */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Top Result */}
            {filteredSongs[0] && (
              <div className="lg:col-span-2 space-y-3">
                <h2 className="text-xl font-bold text-white">Top result</h2>
                <div
                  onClick={() => handlePlay(filteredSongs[0])}
                  className="group relative bg-[#181818] hover:bg-[#282828] rounded-lg p-5 transition-colors cursor-pointer space-y-4"
                >
                  <div
                    className={cn(
                      "w-24 h-24 rounded-md bg-gradient-to-br flex items-center justify-center shadow-lg",
                      filteredSongs[0].gradient
                    )}
                  >
                    <Music className="h-10 w-10 text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-extrabold text-white truncate">
                      {filteredSongs[0].title}
                    </h3>
                    <p className="text-sm text-[#b3b3b3] mt-1">
                      Song •{" "}
                      <span className="text-white font-medium">
                        {filteredSongs[0].artist}
                      </span>
                    </p>
                  </div>
                  <span className="spotify-play-fab absolute bottom-5 right-5 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0">
                    <Play className="h-5 w-5 fill-current ml-0.5" />
                  </span>
                </div>
              </div>
            )}

            {/* Songs List */}
            <div className="lg:col-span-3 space-y-3">
              <h2 className="text-xl font-bold text-white">Songs</h2>
              <div className="space-y-1">
                {(filteredSongs.length > 0 ? filteredSongs : mockSongs).map(
                  (song) => (
                    <div
                      key={song.id}
                      onClick={() => handlePlay(song)}
                      className="group flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
                    >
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
                          {song.artist}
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
                      <span className="text-xs text-[#b3b3b3] tabular-nums ml-2">
                        {Math.floor(song.duration / 60)}:
                        {(song.duration % 60).toString().padStart(2, "0")}
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>

          {/* Artists Row */}
          {activeTab !== "songs" && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-white">Artists</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                {mockArtists.map((artist) => (
                  <div
                    key={artist.id}
                    className="group spotify-media-card flex flex-col"
                  >
                    <div className="relative aspect-square w-full mb-3">
                      <div
                        className={cn(
                          "w-full h-full rounded-full bg-gradient-to-br flex flex-col items-center justify-center shadow-lg",
                          artist.gradient
                        )}
                      >
                        <Mic2 className="h-7 w-7 text-white/85 mb-1" />
                        <span className="text-base font-extrabold text-white">
                          {artist.initials}
                        </span>
                      </div>
                      <span className="spotify-play-fab absolute bottom-2 right-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0">
                        <Play className="h-5 w-5 fill-current ml-0.5" />
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white truncate">
                      {artist.name}
                    </h3>
                    <p className="text-xs text-[#b3b3b3]">Artist</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
