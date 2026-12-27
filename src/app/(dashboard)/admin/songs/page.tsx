"use client";

import { useState, useEffect, useCallback } from "react";
import { AXIOS_API, SongItem } from "@/api/api.service";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";
import { Pagination, usePagination } from "@/components/ui/pagination";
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
  const { playSong } = useMusicPlayer();
  const [songs, setSongs] = useState<SongItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"ALL" | "PENDING" | "APPROVED" | "REJECTED">("ALL");
  const [search, setSearch] = useState("");
  const [searchReady, setSearchReady] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const q = new URLSearchParams(window.location.search).get("q") || "";
      if (q) setSearch(q);
      const onGlobalSearch = (ev: Event) => {
        setSearch(String((ev as CustomEvent).detail || ""));
      };
      window.addEventListener("sublime:search", onGlobalSearch);
      setSearchReady(true);
      return () => window.removeEventListener("sublime:search", onGlobalSearch);
    }
    setSearchReady(true);
  }, []);

  const fetchSongs = useCallback(async (q?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await AXIOS_API.SONG.getAllForAdmin(undefined, q);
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
    if (!searchReady) return;
    const timer = setTimeout(() => {
      fetchSongs(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchSongs, search, searchReady]);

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
    if (activeTab === "PENDING") return s.status === 0;
    if (activeTab === "APPROVED") return s.status === 1;
    if (activeTab === "REJECTED") return s.status === 2;
    return true;
  });

  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedSongs,
    setCurrentPage,
    setPageSize,
    resetPage,
  } = usePagination(filtered, 10);

  useEffect(() => {
    resetPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, search]);

  const tabCounts = {
    ALL: songs.length,
    PENDING: songs.filter((s) => s.status === 0).length,
    APPROVED: songs.filter((s) => s.status === 1).length,
    REJECTED: songs.filter((s) => s.status === 2).length,
  };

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
              {tab} ({tabCounts[tab]})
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
            {paginatedSongs.map((song) => (
              <div
                key={song.id}
                className="flex flex-col gap-2.5 md:grid md:grid-cols-[1.8fr_1fr_90px_100px_140px] md:items-center md:gap-4 px-4 sm:px-5 py-3 hover:bg-white/[0.04] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      const playableList = songs.map((item) => ({
                        id: item.id,
                        title: item.name,
                        artist: item.artistName,
                        artists: item.artists,
                        album: item.albumName || "Single",
                        duration: item.duration || 180,
                        audioUrl: item.audio,
                        coverUrl: item.avatar || "",
                        genre: item.genreName,
                        lyrics: item.lyrics,
                      }));
                      const playable =
                        playableList.find((item) => item.id === song.id) ||
                        playableList[0];
                      playSong(playable, playableList);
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

      {!loading && filtered.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalItems={filtered.length}
          pageSize={pageSize}
          pageSizeOptions={[10, 20, 50]}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
          itemLabel="songs"
        />
      )}

      {ConfirmDialog}
    </div>
  );
}
