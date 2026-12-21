"use client";

import { useState } from "react";
import { useSongDrawer } from "@/contexts/song-drawer-context";
import { useMusicPlayer } from "@/contexts/music-player-context";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Play,
  Pause,
  Shuffle,
  Heart,
  Search,
  Clock,
  Music,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface LikedSong {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  likedAt: string;
  genre: string;
  gradient: string;
  coverUrl?: string;
  isLiked: boolean;
  releaseDate?: string;
  playCount?: number;
  lyrics?: string;
}

export default function LikedSongs() {
  const { confirm, ConfirmDialog } = useConfirmDialog();
  const { openDrawer } = useSongDrawer();
  const { currentSong, isPlaying, setCurrentSong, setIsPlaying, playPause } =
    useMusicPlayer();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterGenre, setFilterGenre] = useState("all");

  const [likedSongs, setLikedSongs] = useState<LikedSong[]>([
    {
      id: "1",
      title: "Summer Vibes",
      artist: "John Doe",
      album: "Summer Collection",
      duration: 225,
      likedAt: "Jun 20, 2024",
      genre: "Pop",
      gradient: "from-[#1db954] to-[#064e3b]",
      isLiked: true,
      playCount: 1250000,
      lyrics:
        "Summer vibes are calling me\nTo the beach where I want to be\nWaves are crashing on the shore\nThis is what I'm living for",
    },
    {
      id: "2",
      title: "Midnight Dreams",
      artist: "Jane Smith",
      album: "Night Songs",
      duration: 252,
      likedAt: "Jun 18, 2024",
      genre: "Electronic",
      gradient: "from-[#6366f1] to-[#1e1b4b]",
      isLiked: true,
      playCount: 890000,
      lyrics:
        "In the midnight hour\nWhen the world is still\nI close my eyes and dream\nOf a love that's real",
    },
    {
      id: "3",
      title: "City Lights",
      artist: "Mike Johnson",
      album: "Urban Stories",
      duration: 235,
      likedAt: "Jun 15, 2024",
      genre: "Hip Hop",
      gradient: "from-[#ec4899] to-[#4c0519]",
      isLiked: true,
      playCount: 2100000,
    },
    {
      id: "4",
      title: "New Beginning",
      artist: "Indie Artist",
      album: "Fresh Start",
      duration: 208,
      likedAt: "Jun 10, 2024",
      genre: "Indie",
      gradient: "from-[#f59e0b] to-[#78350f]",
      isLiked: true,
      playCount: 450000,
    },
    {
      id: "5",
      title: "Ocean Waves",
      artist: "Sarah Wilson",
      album: "Nature Sounds",
      duration: 320,
      likedAt: "Jun 8, 2024",
      genre: "Ambient",
      gradient: "from-[#0ea5e9] to-[#0c4a6e]",
      isLiked: true,
      playCount: 320000,
    },
    {
      id: "6",
      title: "Dance Floor",
      artist: "EDM Artist",
      album: "Party Hits",
      duration: 195,
      likedAt: "Jun 5, 2024",
      genre: "Electronic",
      gradient: "from-[#a855f7] to-[#3b0764]",
      isLiked: true,
      playCount: 1800000,
    },
  ]);

  const genres = Array.from(new Set(likedSongs.map((s) => s.genre)));

  const filteredSongs = likedSongs.filter((song) => {
    const matchesSearch =
      song.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      song.artist.toLowerCase().includes(searchTerm.toLowerCase()) ||
      song.album.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGenre = filterGenre === "all" || song.genre === filterGenre;
    return matchesSearch && matchesGenre;
  });

  const handlePlaySong = (song: LikedSong) => {
    if (currentSong?.id === song.id) {
      playPause();
    } else {
      setCurrentSong(song);
      setIsPlaying(true);
    }
    openDrawer(song);
  };

  const handleUnlikeSong = async (e: React.MouseEvent, songId: string) => {
    e.stopPropagation();
    await confirm({
      title: "Remove from Liked Songs",
      description:
        "Are you sure you want to remove this song from your Liked Songs?",
      variant: "destructive",
      confirmText: "Remove",
      onConfirm: () => {
        setLikedSongs((prev) => prev.filter((song) => song.id !== songId));
      },
    });
  };

  return (
    <div className="min-h-full bg-[#121212]">
      {/* Authentic Spotify Full-Bleed Purple Hero Banner */}
      <div className="bg-gradient-to-b from-[#5038a0] via-[#34236b] to-[#121212] px-6 pt-8 pb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6">
          <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-[4px] bg-gradient-to-br from-[#450af5] via-[#6d5ce7] to-[#c4efd9] flex items-center justify-center shadow-[0_8px_40px_rgba(0,0,0,0.55)] shrink-0">
            <Heart className="h-24 w-24 text-white fill-white" />
          </div>

          <div className="space-y-2 min-w-0">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Playlist
            </span>
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white">
              Liked Songs
            </h1>
            <p className="text-sm text-white/80 pt-2">
              <span className="font-bold text-white">Music Lover</span> •{" "}
              {likedSongs.length} songs
            </p>
          </div>
        </div>
      </div>

      {/* Action Bar + Search/Filter */}
      <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => {
              if (filteredSongs[0]) handlePlaySong(filteredSongs[0]);
            }}
            disabled={filteredSongs.length === 0}
            className="w-14 h-14 rounded-full bg-[#1ed760] hover:bg-[#3be477] hover:scale-105 text-black flex items-center justify-center shadow-lg transition-transform disabled:opacity-40"
          >
            {isPlaying ? (
              <Pause className="h-6 w-6 fill-current" />
            ) : (
              <Play className="h-6 w-6 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            className="text-[#b3b3b3] hover:text-white transition-colors"
            title="Shuffle"
          >
            <Shuffle className="h-7 w-7" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex items-center bg-[#242424] rounded-md h-9 px-3 w-56">
            <Search className="h-4 w-4 text-[#b3b3b3] mr-2 shrink-0" />
            <input
              type="text"
              placeholder="Search in Liked Songs"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-transparent text-xs text-white placeholder:text-[#b3b3b3] focus:outline-none"
            />
          </div>

          <select
            value={filterGenre}
            onChange={(e) => setFilterGenre(e.target.value)}
            className="enhanced-select h-9 text-xs"
          >
            <option value="all" className="bg-[#282828]">
              All Genres
            </option>
            {genres.map((g) => (
              <option key={g} value={g} className="bg-[#282828]">
                {g}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Spotify Borderless Tracklist Table */}
      <div className="px-6 pb-8">
        <div className="grid grid-cols-[32px_1fr_1fr_110px_72px] items-center gap-4 px-4 py-2 border-b border-white/10 text-xs font-medium text-[#b3b3b3] uppercase tracking-wider">
          <span className="text-center">#</span>
          <span>Title</span>
          <span className="hidden md:block">Album</span>
          <span className="hidden lg:block">Date added</span>
          <span className="flex justify-end">
            <Clock className="h-4 w-4" />
          </span>
        </div>

        <div className="mt-2 space-y-0.5">
          {filteredSongs.map((song, index) => {
            const isActive = currentSong?.id === song.id;
            return (
              <div
                key={song.id}
                onClick={() => handlePlaySong(song)}
                className="group grid grid-cols-[32px_1fr_1fr_110px_72px] items-center gap-4 px-4 py-2 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-center">
                  <span
                    className={cn(
                      "text-sm group-hover:hidden",
                      isActive ? "text-[#1ed760] font-bold" : "text-[#b3b3b3]"
                    )}
                  >
                    {index + 1}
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

                <span className="hidden md:block text-sm text-[#b3b3b3] group-hover:text-white truncate">
                  {song.album}
                </span>

                <span className="hidden lg:block text-xs text-[#b3b3b3]">
                  {song.likedAt}
                </span>

                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={(e) => handleUnlikeSong(e, song.id)}
                    className="text-[#1ed760] hover:scale-110 transition-transform"
                    title="Remove from Liked Songs"
                  >
                    <Heart className="h-4 w-4 fill-current" />
                  </button>
                  <span className="text-xs text-[#b3b3b3] tabular-nums">
                    {Math.floor(song.duration / 60)}:
                    {(song.duration % 60).toString().padStart(2, "0")}
                  </span>
                </div>
              </div>
            );
          })}

          {filteredSongs.length === 0 && (
            <div className="text-center py-16 text-[#b3b3b3]">
              <Heart className="h-10 w-10 mx-auto mb-3 opacity-60" />
              <p className="text-base font-bold text-white">No songs found</p>
              <p className="text-sm mt-1">Try another search or genre filter.</p>
            </div>
          )}
        </div>
      </div>

      {ConfirmDialog}
    </div>
  );
}
