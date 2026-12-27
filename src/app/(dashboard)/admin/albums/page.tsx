"use client";

import { useState, useEffect, useCallback } from "react";
import { AXIOS_API, AlbumItem } from "@/api/api.service";
import { Button } from "@/components/ui/button";
import { AlbumForm, AlbumFormData } from "@/components/forms/album-form";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";
import { Pagination, usePagination } from "@/components/ui/pagination";
import {
  Album,
  Search,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Plus,
  Music,
  Loader2,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdminAlbums() {
  const { confirm, ConfirmDialog } = useConfirmDialog();
  const [albums, setAlbums] = useState<AlbumItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [albumFormOpen, setAlbumFormOpen] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState<AlbumItem | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchReady, setSearchReady] = useState(false);
  const [statusFilter, setStatusFilter] = useState<
    "all" | "draft" | "published" | "archived"
  >("all");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const q = new URLSearchParams(window.location.search).get("q") || "";
      if (q) setSearchQuery(q);
      const onGlobalSearch = (ev: Event) => {
        setSearchQuery(String((ev as CustomEvent).detail || ""));
      };
      window.addEventListener("sublime:search", onGlobalSearch);
      setSearchReady(true);
      return () => window.removeEventListener("sublime:search", onGlobalSearch);
    }
    setSearchReady(true);
  }, []);

  const fetchAlbums = useCallback(async (q?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await AXIOS_API.ALBUM.getAllForAdmin(q);
      if (res.result?.status && res.data) {
        setAlbums(res.data);
      } else {
        setError(res.result?.responseMessage || "Failed to load albums.");
      }
    } catch {
      setError("Cannot reach backend server to load albums.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!searchReady) return;
    const timer = setTimeout(() => {
      fetchAlbums(searchQuery);
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchAlbums, searchQuery, searchReady]);

  const filteredAlbums = albums.filter((album) => {
    return statusFilter === "all" || album.status === statusFilter;
  });

  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedAlbums,
    setCurrentPage,
    setPageSize,
    resetPage,
  } = usePagination(filteredAlbums, 10);

  useEffect(() => {
    resetPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, searchQuery]);

  const handleAlbumSubmit = async (data: AlbumFormData) => {
    setSaving(true);
    setError(null);
    try {
      const res = editingAlbum
        ? await AXIOS_API.ALBUM.updateByAdmin(editingAlbum.id, data)
        : await AXIOS_API.ALBUM.createByAdmin(data);

      if (!res.result?.status || !res.data) {
        setError(res.result?.responseMessage || "Failed to save album.");
        return;
      }

      if (editingAlbum) {
        setAlbums((prev) =>
          prev.map((a) => (a.id === editingAlbum.id ? res.data! : a))
        );
      } else {
        setAlbums((prev) => [res.data!, ...prev]);
      }
      setAlbumFormOpen(false);
      setEditingAlbum(null);
    } catch {
      setError("Cannot reach backend server to save album.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (album: AlbumItem) => {
    setError(null);
    const nextStatus = album.status === "published" ? "draft" : "published";
    const res = await AXIOS_API.ALBUM.updateStatusByAdmin(album.id, nextStatus);
    if (res.result?.status && res.data) {
      setAlbums((prev) => prev.map((a) => (a.id === album.id ? res.data! : a)));
    } else {
      setError(res.result?.responseMessage || "Failed to update album status.");
    }
  };

  const handleDeleteAlbum = async (album: AlbumItem) => {
    await confirm({
      title: "Delete Album",
      description: `Are you sure you want to delete "${album.title}" by ${album.artist}? This action cannot be undone.`,
      variant: "destructive",
      confirmText: "Delete Album",
      cancelText: "Cancel",
      onConfirm: async () => {
        const res = await AXIOS_API.ALBUM.deleteByAdmin(album.id);
        if (res.result?.status) {
          setAlbums((prev) => prev.filter((a) => a.id !== album.id));
        } else {
          setError(res.result?.responseMessage || "Failed to delete album.");
        }
      },
    });
  };

  const totalPlays = albums.reduce((sum, a) => sum + (a.plays || 0), 0);
  const publishedCount = albums.filter((a) => a.status === "published").length;
  const draftCount = albums.filter((a) => a.status === "draft").length;
  const archivedCount = albums.filter((a) => a.status === "archived").length;
  const statusCounts = {
    all: albums.length,
    published: publishedCount,
    draft: draftCount,
    archived: archivedCount,
  };

  return (
    <div className="px-4 sm:px-6 py-5 sm:py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#1ed760]">
            Admin Studio
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-0.5">
            Albums ({albums.length})
          </h1>
        </div>
        <Button
          variant="spotify"
          onClick={() => {
            setEditingAlbum(null);
            setAlbumFormOpen(true);
          }}
        >
          <Plus className="h-4 w-4 mr-1.5" />
          Add New Album
        </Button>
      </div>

      {/* Live Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Albums", value: albums.length, icon: Album },
          { label: "Published", value: publishedCount, icon: Eye },
          { label: "Drafts", value: draftCount, icon: EyeOff },
          { label: "Total Plays", value: totalPlays.toLocaleString(), icon: Music },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-[#181818] border border-white/[0.06] rounded-xl p-4"
          >
            <div className="flex items-center justify-between text-[#b3b3b3] mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">
                {stat.label}
              </span>
              <stat.icon className="h-4 w-4 text-[#1ed760]" />
            </div>
            <p className="text-2xl font-black text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Filter Pills + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "published", "draft", "archived"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-bold capitalize transition-colors",
                statusFilter === st
                  ? "bg-white text-black"
                  : "bg-[#232323] text-white hover:bg-[#2a2a2a]"
              )}
            >
              {st} ({statusCounts[st]})
            </button>
          ))}
        </div>

        <div className="relative flex items-center bg-[#242424] rounded-full h-10 px-4 w-full sm:w-72">
          <Search className="h-4 w-4 text-[#b3b3b3] mr-2.5 shrink-0" />
          <input
            type="text"
            placeholder="Search album or artist..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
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
          <span>Loading albums...</span>
        </div>
      ) : filteredAlbums.length === 0 ? (
        <div className="text-center py-16 bg-[#181818] border border-white/[0.06] rounded-xl space-y-2">
          <Album className="h-10 w-10 text-[#b3b3b3] mx-auto" />
          <p className="text-white font-bold">No albums found</p>
          <p className="text-xs text-[#b3b3b3]">
            Albums created by artists or admins will appear here.
          </p>
        </div>
      ) : (
        <div className="bg-[#181818] border border-white/[0.06] rounded-xl overflow-hidden">
          <div className="hidden md:grid md:grid-cols-[2fr_1fr_90px_100px_140px] gap-4 px-5 py-3 border-b border-white/10 text-xs font-bold uppercase tracking-wider text-[#b3b3b3]">
            <span>Album</span>
            <span>Tracks / Duration</span>
            <span>Plays</span>
            <span>Status</span>
            <span className="text-right">Actions</span>
          </div>

          <div className="divide-y divide-white/[0.05]">
            {paginatedAlbums.map((album) => (
              <div
                key={album.id}
                className="flex flex-col gap-2.5 md:grid md:grid-cols-[2fr_1fr_90px_100px_140px] md:items-center md:gap-4 px-4 sm:px-5 py-3 hover:bg-white/[0.04] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-[4px] bg-[#282828] overflow-hidden shrink-0 flex items-center justify-center">
                    {album.coverImage ? (
                      <img
                        src={album.coverImage}
                        alt={album.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Album className="h-5 w-5 text-[#b3b3b3]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      {album.title}
                    </p>
                    <p className="text-xs text-[#b3b3b3] truncate">
                      {album.artist}
                      {album.genre ? ` • ${album.genre}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#b3b3b3]">
                  <span>{album.totalTracks} tracks</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {album.duration || "0:00"}
                  </span>
                </div>

                <span className="text-xs font-semibold text-white tabular-nums">
                  {(album.plays || 0).toLocaleString()}
                </span>

                <div>
                  <span
                    className={cn(
                      "text-[11px] font-bold px-2.5 py-0.5 rounded-full capitalize",
                      album.status === "published"
                        ? "bg-[#1ed760]/15 text-[#1ed760]"
                        : album.status === "draft"
                        ? "bg-amber-500/15 text-amber-400"
                        : "bg-white/10 text-[#b3b3b3]"
                    )}
                  >
                    {album.status}
                  </span>
                </div>

                <div className="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAlbum(album);
                      setAlbumFormOpen(true);
                    }}
                    title="Edit album"
                    className="p-1.5 rounded-md text-[#b3b3b3] hover:text-white hover:bg-white/10"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(album)}
                    title={
                      album.status === "published"
                        ? "Move to Draft"
                        : "Publish Album"
                    }
                    className="p-1.5 rounded-md text-amber-400 hover:bg-amber-500/15"
                  >
                    {album.status === "published" ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteAlbum(album)}
                    title="Delete album"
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

      {!loading && filteredAlbums.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalItems={filteredAlbums.length}
          pageSize={pageSize}
          pageSizeOptions={[10, 20, 50]}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
          itemLabel="albums"
        />
      )}

      <AlbumForm
        open={albumFormOpen}
        onOpenChange={setAlbumFormOpen}
        onSubmit={handleAlbumSubmit}
        initialData={
          editingAlbum
            ? {
                id: editingAlbum.id,
                title: editingAlbum.title,
                artist: editingAlbum.artist,
                releaseDate: editingAlbum.releaseDate || "",
                genres: editingAlbum.genres || [],
                genre: editingAlbum.genre,
                description: editingAlbum.description,
                coverImage: editingAlbum.coverImage || "",
                totalTracks: editingAlbum.totalTracks,
                duration: editingAlbum.duration,
                status: editingAlbum.status,
                label: editingAlbum.label,
                copyright: editingAlbum.copyright,
                language: editingAlbum.language,
                explicit: editingAlbum.explicit,
                tags: editingAlbum.tags,
              }
            : undefined
        }
        loading={saving}
      />

      {ConfirmDialog}
    </div>
  );
}
