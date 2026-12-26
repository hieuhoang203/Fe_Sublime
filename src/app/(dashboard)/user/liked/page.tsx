"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSongDrawer } from "@/contexts/song-drawer-context";
import { useMusicPlayer, Song } from "@/contexts/music-player-context";
import { useAuth } from "@/contexts/auth-context";
import { AXIOS_API, SongItem } from "@/api/api.service";
import { ArtistLinks } from "@/components/ui/artist-links";
import { Button } from "@/components/ui/button";
import { Play, Pause, Heart, Search, Clock, Music, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

function mapSong(item: SongItem): Song {
  return {
    id: item.id,
    title: item.name,
    artist: item.artistName || "Unknown Artist",
    artists: item.artists,
    album: item.albumName || "Single",
    duration: item.duration || 0,
    audioUrl: item.audio,
    coverUrl: item.avatar || "",
    isLiked: true,
    genre: item.genreName,
    lyrics: item.lyrics,
  };
}

export default function LikedSongs() {
  const { isAuthenticated, user } = useAuth();
  const { openDrawer } = useSongDrawer();
  const { currentSong, isPlaying, playSong, toggleSongLike } = useMusicPlayer();
  const [likedSongs, setLikedSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchLiked = useCallback(async () => {
    if (!isAuthenticated) {
      setLikedSongs([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await AXIOS_API.INTERACTION.getLikedSongs();
      if (res.result?.status && res.data) {
        setLikedSongs(res.data.map(mapSong));
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchLiked();
  }, [fetchLiked]);

  const handleUnlike = async (e: React.MouseEvent, songId: string) => {
    e.stopPropagation();
    setLikedSongs((prev) => prev.filter((s) => s.id !== songId));
    await toggleSongLike(songId);
  };

  const filtered = likedSongs.filter(
    (s) =>
      s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.artist.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-full bg-[#121212]">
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
              <span className="font-bold text-white">
                {user ? `${user.firstName} ${user.lastName}` : "Guest"}
              </span>{" "}
              • {likedSongs.length} {likedSongs.length === 1 ? "song" : "songs"}
            </p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            if (filtered[0]) {
              playSong(filtered[0], filtered);
              openDrawer(filtered[0]);
            }
          }}
          disabled={filtered.length === 0}
          className="w-14 h-14 rounded-full bg-[#1ed760] hover:bg-[#3be477] hover:scale-105 text-black flex items-center justify-center shadow-lg transition-transform disabled:opacity-40"
        >
          {isPlaying ? (
            <Pause className="h-6 w-6 fill-current" />
          ) : (
            <Play className="h-6 w-6 fill-current ml-0.5" />
          )}
        </button>

        <div className="relative flex items-center bg-[#242424] rounded-full h-9 px-3.5 w-60">
          <Search className="h-4 w-4 text-[#b3b3b3] mr-2 shrink-0" />
          <input
            type="text"
            placeholder="Search in Liked Songs"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-transparent text-xs text-white placeholder:text-[#b3b3b3] focus:outline-none"
          />
        </div>
      </div>

      <div className="px-6 pb-8">
        {!isAuthenticated ? (
          <div className="text-center py-16 space-y-3">
            <Heart className="h-10 w-10 text-[#b3b3b3] mx-auto" />
            <p className="text-white font-bold">Sign in to see your Liked Songs</p>
            <Button variant="spotify" size="sm" asChild>
              <Link href="/login">Log in</Link>
            </Button>
          </div>
        ) : loading ? (
          <div className="flex items-center justify-center py-16 text-[#b3b3b3] gap-2">
            <Loader2 className="h-5 w-5 animate-spin text-[#1ed760]" />
            <span>Loading liked songs...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-[#b3b3b3] space-y-3">
            <Heart className="h-10 w-10 mx-auto opacity-60" />
            <p className="text-base font-bold text-white">No liked songs yet</p>
            <p className="text-sm">
              Tap the heart icon while listening to save tracks here.
            </p>
            <Button variant="spotify" size="sm" asChild>
              <Link href="/">Explore Music</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-[28px_1fr_64px] md:grid-cols-[32px_1fr_1fr_72px] items-center gap-3 md:gap-4 px-3 md:px-4 py-2 border-b border-white/10 text-xs font-medium text-[#b3b3b3] uppercase tracking-wider">
              <span className="text-center">#</span>
              <span>Title</span>
              <span className="hidden md:block">Album</span>
              <span className="flex justify-end">
                <Clock className="h-4 w-4" />
              </span>
            </div>

            <div className="mt-2 space-y-0.5">
              {filtered.map((song, index) => {
                const isActive = currentSong?.id === song.id;
                return (
                  <div
                    key={song.id}
                    onClick={() => {
                      playSong(song, filtered);
                      openDrawer(song);
                    }}
                    className="group grid grid-cols-[28px_1fr_64px] md:grid-cols-[32px_1fr_1fr_72px] items-center gap-3 md:gap-4 px-3 md:px-4 py-2 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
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
                      <div className="w-10 h-10 rounded-[4px] bg-[#282828] overflow-hidden shrink-0 flex items-center justify-center">
                        {song.coverUrl ? (
                          <img
                            src={song.coverUrl}
                            alt={song.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Music className="h-4 w-4 text-[#b3b3b3]" />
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
                        <div className="text-xs text-[#b3b3b3] truncate">
                          <ArtistLinks
                            artists={song.artists}
                            fallbackName={song.artist}
                          />
                        </div>
                      </div>
                    </div>

                    <span className="hidden md:block text-sm text-[#b3b3b3] truncate">
                      {song.album}
                    </span>

                    <div className="flex items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={(e) => handleUnlike(e, song.id)}
                        className="text-[#1ed760] hover:scale-110 transition-transform"
                        title="Remove from Liked Songs"
                      >
                        <Heart className="h-4 w-4 fill-current" />
                      </button>
                      <span className="text-xs text-[#b3b3b3] tabular-nums">
                        {Math.floor((song.duration || 0) / 60)}:
                        {((song.duration || 0) % 60).toString().padStart(2, "0")}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
