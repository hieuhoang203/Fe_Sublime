"use client";

import { useState, useEffect, useCallback } from "react";
import { AXIOS_API, SongItem } from "@/api/api.service";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";
import { useSongDrawer } from "@/contexts/song-drawer-context";
import { useMusicPlayer } from "@/contexts/music-player-context";
import {
  Music,
  Search,
  Check,
  X,
  Trash2,
  Play,
  Loader2,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdminSongs() {
  const { confirm, ConfirmDialog } = useConfirmDialog();
  const { openDrawer } = useSongDrawer();
  const { setCurrentSong, setIsPlaying } = useMusicPlayer();
  const [songs, setSongs] = useState<SongItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"ALL" | "PENDING" | "APPROVED" | "REJECTED">("ALL");
  const [search, setSearch] = useState("");

  const fetchSongs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await AXIOS_API.SONG.getAllForAdmin();
      if (res.result?.status && res.data) {
        setSongs(res.data);
      } else {
        setError(res.result?.responseMessage || "Failed to load songs.");
      }
    } catch {
      setError("Cannot reach backend server to load songs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSongs();
  }, [fetchSongs]);

  const handleModerate = async (song: SongItem, status: 1 | 2) => {
    setError(null);
    const res = await AXIOS_API.SONG.updateStatusByAdmin(song.id, status);
    if (res.result?.status && res.data) {
      setSongs((prev) => prev.map((s) => (s.id === song.id ? res.data! : s)));
    } else {
      setError(res.result?.responseMessage || "Failed to update song status.");
    }
  };

  const handleDelete = async (song: SongItem) => {
    await confirm({
      title: "Delete Song",
      description: `Delete "${song.name}" permanently?`,
      variant: "destructive",
      confirmText: "Delete",
      onConfirm: async () => {
        const res = await AXIOS_API.SONG.deleteByAdmin(song.id);
        if (res.result?.status) {
          setSongs((prev) => prev.filter((s) => s.id !== song.id));
        } else {
          setError(res.result?.responseMessage || "Failed to delete song.");
        }
      },
    });
  };

  const filtered = songs.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.artistName.toLowerCase().includes(search.toLowerCase());
    if (activeTab === "PENDING") return matchesSearch && s.status === 0;
    if (activeTab === "APPROVED") return matchesSearch && s.status === 1;
    if (activeTab === "REJECTED") return matchesSearch && s.status === 2;
    return matchesSearch;
  });

  const formatDuration = (sec: number) =>
    `${Math.floor((sec || 0) / 60)}:${((sec || 0) % 60).toString().padStart(2, "0")}`;

  return (
    <div className="px-4 sm:px-6 py-5 sm:py-6 space-y-5 sm:space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#1ed760]">
          Admin Studio
        </span>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-0.5">
          Song Moderation ({songs.length})
        </h1>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(["ALL", "PENDING", "APPROVED", "REJECTED"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors",
                activeTab === tab
                  ? "bg-white text-black"
                  : "bg-[#232323] text-white hover:bg-[#2a2a2a]"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative flex items-center bg-[#242424] rounded-full h-10 px-4 w-full sm:w-72">
          <Search className="h-4 w-4 text-[#b3b3b3] mr-2.5 shrink-0" />
          <input
            type="text"
            placeholder="Search song or artist..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-sm text-white placeholder:text-[#b3b3b3] focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-md bg-[#f15e6c]/15 border border-[#f15e6c]/40 text-sm text-[#f15e6c]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-[#b3b3b3] gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-[#1ed760]" />
          <span>Loading songs...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-[#181818] border border-white/[0.06] rounded-lg">
          <Music className="h-10 w-10 text-[#b3b3b3] mx-auto mb-3" />
          <p className="text-white font-bold">No songs found</p>
        </div>
      ) : (
        <div className="bg-[#181818] border border-white/[0.06] rounded-lg overflow-hidden">
          <div className="hidden md:grid md:grid-cols-[1.8fr_1fr_90px_100px_140px] gap-4 px-5 py-3 border-b border-white/10 text-xs font-bold uppercase tracking-wider text-[#b3b3b3]">
            <span>Track</span>
            <span>Genre</span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> Time
            </span>
            <span>Status</span>
            <span className="text-right">Actions</span>
          </div>

          <div className="divide-y divide-white/[0.05]">
            {filtered.map((song) => (
              <div
                key={song.id}
                className="flex flex-col gap-2.5 md:grid md:grid-cols-[1.8fr_1fr_90px_100px_140px] md:items-center md:gap-4 px-4 sm:px-5 py-3 hover:bg-white/[0.04] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      const playable = {
                        id: song.id,
                        title: song.name,
                        artist: song.artistName,
                        artists: song.artists,
                        album: song.albumName || "Single",
                        duration: song.duration || 180,
                        audioUrl: song.audio,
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
                      {song.artistName}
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
                      ? "Approved"
                      : song.status === 0
                      ? "Pending"
                      : "Rejected"}
                  </span>
                </div>

                <div className="flex items-center justify-end gap-1.5">
                  {song.status !== 1 && (
                    <button
                      type="button"
                      onClick={() => handleModerate(song, 1)}
                      title="Approve"
                      className="p-1.5 rounded-md text-[#1ed760] hover:bg-[#1ed760]/15"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  )}
                  {song.status !== 2 && (
                    <button
                      type="button"
                      onClick={() => handleModerate(song, 2)}
                      title="Reject"
                      className="p-1.5 rounded-md text-amber-400 hover:bg-amber-500/15"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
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
