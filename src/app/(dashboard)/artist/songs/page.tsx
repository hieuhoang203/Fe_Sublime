"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { AXIOS_API, SongItem } from "@/api/api.service";
import { Button } from "@/components/ui/button";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";
import { useSongDrawer } from "@/contexts/song-drawer-context";
import { useMusicPlayer } from "@/contexts/music-player-context";
import {
  Music,
  Upload,
  Trash2,
  Play,
  Loader2,
  Clock,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function ArtistSongs() {
  const { confirm, ConfirmDialog } = useConfirmDialog();
  const { openDrawer } = useSongDrawer();
  const { setCurrentSong, setIsPlaying } = useMusicPlayer();
  const [songs, setSongs] = useState<SongItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const fetchMySongs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await AXIOS_API.SONG.getMySongs();
      if (res.result?.status && res.data) {
        setSongs(res.data);
      } else {
        setError(res.result?.responseMessage || "Failed to load your songs.");
      }
    } catch {
      setError("Cannot reach backend server to load songs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMySongs();
  }, [fetchMySongs]);

  const handleDelete = async (song: SongItem) => {
    await confirm({
      title: "Delete Track",
      description: `Are you sure you want to delete "${song.name}"?`,
      variant: "destructive",
      confirmText: "Delete",
      onConfirm: async () => {
        const res = await AXIOS_API.SONG.deleteByArtist(song.id);
        if (res.result?.status) {
          setSongs((prev) => prev.filter((s) => s.id !== song.id));
        } else {
          setError(res.result?.responseMessage || "Failed to delete track.");
        }
      },
    });
  };

  const filtered = songs.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  const formatDuration = (sec: number) =>
    `${Math.floor((sec || 0) / 60)}:${((sec || 0) % 60).toString().padStart(2, "0")}`;

  return (
    <div className="px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#1ed760]">
            Sublime for Artists
          </span>
          <h1 className="text-3xl font-black tracking-tight text-white mt-0.5">
            My Songs ({songs.length})
          </h1>
        </div>
        <Button variant="spotify" asChild>
          <Link href="/artist/upload">
            <Upload className="h-4 w-4 mr-1.5" />
            Upload Track
          </Link>
        </Button>
      </div>

      <div className="max-w-md relative flex items-center bg-[#242424] rounded-full h-10 px-4">
        <Search className="h-4 w-4 text-[#b3b3b3] mr-2.5 shrink-0" />
        <input
          type="text"
          placeholder="Search your tracks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-transparent text-sm text-white placeholder:text-[#b3b3b3] focus:outline-none"
        />
      </div>

      {error && (
        <div className="p-3.5 rounded-md bg-[#f15e6c]/15 border border-[#f15e6c]/40 text-sm text-[#f15e6c]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-[#b3b3b3] gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-[#1ed760]" />
          <span>Loading your tracks...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-[#181818] border border-white/[0.06] rounded-lg">
          <Music className="h-10 w-10 text-[#b3b3b3] mx-auto mb-3" />
          <p className="text-white font-bold">No tracks uploaded yet</p>
          <p className="text-sm text-[#b3b3b3] mt-1 mb-4">
            Upload your first MP3 track with cover art to Cloudinary.
          </p>
          <Button variant="spotify" size="sm" asChild>
            <Link href="/artist/upload">
              <Upload className="h-4 w-4 mr-1.5" />
              Upload First Track
            </Link>
          </Button>
        </div>
      ) : (
        <div className="bg-[#181818] border border-white/[0.06] rounded-lg overflow-hidden">
          <div className="hidden md:grid md:grid-cols-[1.8fr_1fr_90px_100px_80px] gap-4 px-5 py-3 border-b border-white/10 text-xs font-bold uppercase tracking-wider text-[#b3b3b3]">
            <span>Track</span>
            <span>Genre</span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> Time
            </span>
            <span>Status</span>
            <span className="text-right">Action</span>
          </div>

          <div className="divide-y divide-white/[0.05]">
            {filtered.map((song) => (
              <div
                key={song.id}
                className="flex flex-col gap-2.5 md:grid md:grid-cols-[1.8fr_1fr_90px_100px_80px] md:items-center md:gap-4 px-4 sm:px-5 py-3 hover:bg-white/[0.04] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      const playable = {
                        id: song.id,
                        title: song.name,
                        artist: song.artistName,
                        album: song.albumName || "Single",
                        duration: song.duration || 180,
                        coverUrl: song.avatar || "",
                        genre: song.genreName,
                        lyrics: song.lyrics,
                      };
                      setCurrentSong(playable);
                      setIsPlaying(true);
                      openDrawer(playable);
                    }}
                    className="w-10 h-10 rounded-[4px] bg-[#282828] overflow-hidden shrink-0 flex items-center justify-center relative group"
                  >
                    {song.avatar ? (
                      <img
                        src={song.avatar}
                        alt={song.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Music className="h-4 w-4 text-[#b3b3b3]" />
                    )}
                    <span className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <Play className="h-4 w-4 text-[#1ed760] fill-current" />
                    </span>
                  </button>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      {song.name}
                    </p>
                    <p className="text-xs text-[#b3b3b3] truncate">
                      {song.releaseDate || "Single"}
                    </p>
                  </div>
                </div>

                <span className="text-xs text-[#b3b3b3] truncate">
                  {song.genreName || "—"}
                </span>

                <span className="text-xs text-[#b3b3b3] tabular-nums">
                  {formatDuration(song.duration)}
                </span>

                <div>
                  <span
                    className={cn(
                      "text-[11px] font-bold px-2.5 py-0.5 rounded-full",
                      song.status === 1
                        ? "bg-[#1ed760]/15 text-[#1ed760]"
                        : song.status === 0
                        ? "bg-amber-500/15 text-amber-400"
                        : "bg-[#f15e6c]/15 text-[#f15e6c]"
                    )}
                  >
                    {song.status === 1
                      ? "Published"
                      : song.status === 0
                      ? "Pending"
                      : "Rejected"}
                  </span>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleDelete(song)}
                    title="Delete"
                    className="p-1.5 rounded-md text-[#b3b3b3] hover:text-[#f15e6c] hover:bg-[#f15e6c]/15"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {ConfirmDialog}
    </div>
  );
}
