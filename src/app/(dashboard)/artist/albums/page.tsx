"use client";

import { useState, useEffect, useCallback } from "react";
import { AXIOS_API, AlbumItem } from "@/api/api.service";
import { Button } from "@/components/ui/button";
import { AlbumForm, AlbumFormData } from "@/components/forms/album-form";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Album,
  Plus,
  Edit,
  Trash2,
  Music,
  Search,
  Calendar,
  Clock,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function ArtistAlbums() {
  const { confirm, ConfirmDialog } = useConfirmDialog();
  const [albums, setAlbums] = useState<AlbumItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAlbumForm, setShowAlbumForm] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState<AlbumItem | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchReady, setSearchReady] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>("all");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const q = new URLSearchParams(window.location.search).get("q") || "";
      if (q) setSearchTerm(q);
      const onGlobalSearch = (ev: Event) => {
        setSearchTerm(String((ev as CustomEvent).detail || ""));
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
      const res = await AXIOS_API.ALBUM.getMyAlbums(q);
      if (res.result?.status && res.data) {
        setAlbums(res.data);
      } else {
        setError(res.result?.responseMessage || "Failed to load your albums.");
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
      fetchAlbums(searchTerm);
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchAlbums, searchTerm, searchReady]);

  const filteredAlbums = albums.filter((album) => {
    return filterStatus === "all" || album.status === filterStatus;
  });

  const handleAddAlbum = () => {
    setEditingAlbum(null);
    setShowAlbumForm(true);
  };

  const handleEditAlbum = (album: AlbumItem) => {
    setEditingAlbum(album);
    setShowAlbumForm(true);
  };

  const handleDeleteAlbum = async (album: AlbumItem) => {
    await confirm({
      title: "Delete Album",
      description: `Are you sure you want to delete "${album.title}"? Tracks linked to this album will remain in your catalog as singles.`,
      variant: "destructive",
      confirmText: "Delete",
      onConfirm: async () => {
        const res = await AXIOS_API.ALBUM.deleteByArtist(album.id);
        if (res.result?.status) {
          setAlbums((prev) => prev.filter((a) => a.id !== album.id));
        } else {
          setError(res.result?.responseMessage || "Failed to delete album.");
        }
      },
    });
  };

  const handleAlbumSubmit = async (data: AlbumFormData) => {
    setSaving(true);
    setError(null);
    try {
      const res = editingAlbum
        ? await AXIOS_API.ALBUM.updateByArtist(editingAlbum.id, data)
        : await AXIOS_API.ALBUM.createByArtist(data);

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
      setShowAlbumForm(false);
      setEditingAlbum(null);
    } catch {
      setError("Cannot reach backend server to save album.");
    } finally {
      setSaving(false);
    }
  };

  const statusBadgeClass = (status: string) => {
    if (status === "published") return "bg-[#1ed760]/15 text-[#1ed760]";
    if (status === "draft") return "bg-amber-500/15 text-amber-400";
    return "bg-white/10 text-[#b3b3b3]";
  };

  return (
    <div className="px-4 sm:px-6 py-5 sm:py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#1ed760]">
            Sublime for Artists
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-0.5">
            My Albums ({albums.length})
          </h1>
          <p className="text-xs text-[#b3b3b3] mt-1">
            Create and organize your album discography.
          </p>
        </div>
        <Button onClick={handleAddAlbum} variant="spotify">
          <Plus className="h-4 w-4 mr-1.5" />
          Create New Album
        </Button>
      </div>

      {/* Filters + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "published", "draft", "archived"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-bold capitalize transition-colors",
                filterStatus === st
                  ? "bg-white text-black"
                  : "bg-[#232323] text-white hover:bg-[#2a2a2a]"
              )}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative flex items-center bg-[#242424] rounded-full h-10 px-4 w-full sm:w-72">
          <Search className="h-4 w-4 text-[#b3b3b3] mr-2.5 shrink-0" />
          <input
            type="text"
            placeholder="Search albums or genres..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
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
          <span>Loading your albums...</span>
        </div>
      ) : filteredAlbums.length === 0 ? (
        <div className="text-center py-16 bg-[#181818] border border-white/[0.06] rounded-xl space-y-3">
          <Album className="h-10 w-10 text-[#b3b3b3] mx-auto" />
          <p className="text-white font-bold">
            {albums.length === 0
              ? "No albums created yet"
              : "No matching albums"}
          </p>
          <p className="text-xs text-[#b3b3b3]">
            {albums.length === 0
              ? "Start by creating your first album to group your releases."
              : "Try adjusting your search or status filter."}
          </p>
          {albums.length === 0 && (
            <Button onClick={handleAddAlbum} variant="spotify" size="sm">
              <Plus className="h-4 w-4 mr-1.5" />
              Create Your First Album
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredAlbums.map((album) => (
            <div
              key={album.id}
              className="bg-[#181818] border border-white/[0.06] hover:border-white/15 rounded-xl overflow-hidden transition-colors flex flex-col"
            >
              <div className="relative h-48 bg-[#121212] flex items-center justify-center overflow-hidden">
                {album.coverImage ? (
                  <img
                    src={album.coverImage}
                    alt={album.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Album className="h-14 w-14 text-[#555]" />
                )}
                <span
                  className={cn(
                    "absolute top-3 right-3 text-[11px] font-bold px-2.5 py-0.5 rounded-full capitalize backdrop-blur-sm",
                    statusBadgeClass(album.status)
                  )}
                >
                  {album.status}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <h3 className="text-white font-bold text-base truncate">
                    {album.title}
                  </h3>
                  <p className="text-xs text-[#b3b3b3] truncate">
                    {album.artist}
                    {album.genre ? ` • ${album.genre}` : ""}
                  </p>
                  {album.description && (
                    <p className="text-xs text-[#a7a7a7] line-clamp-2 pt-0.5">
                      {album.description}
                    </p>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#b3b3b3]">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Music className="h-3.5 w-3.5" />
                        {album.totalTracks} tracks
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {album.duration || "0:00"}
                      </span>
                    </div>
                    <span className="font-semibold text-white">
                      {album.plays.toLocaleString()} plays
                    </span>
                  </div>

                  {album.releaseDate && (
                    <div className="flex items-center gap-1.5 text-[11px] text-[#8a8a8a]">
                      <Calendar className="h-3 w-3" />
                      Released {album.releaseDate}
                    </div>
                  )}

                  {album.tags && album.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {album.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 bg-white/[0.06] text-white text-[11px] rounded-full"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-white/[0.06]">
                    <button
                      type="button"
                      onClick={() => handleEditAlbum(album)}
                      title="Edit album"
                      className="p-1.5 rounded-md text-[#b3b3b3] hover:text-[#1ed760] hover:bg-[#1ed760]/15 transition-colors"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAlbum(album)}
                      title="Delete album"
                      className="p-1.5 rounded-md text-[#b3b3b3] hover:text-[#f15e6c] hover:bg-[#f15e6c]/15 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AlbumForm
        open={showAlbumForm}
        onOpenChange={setShowAlbumForm}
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
