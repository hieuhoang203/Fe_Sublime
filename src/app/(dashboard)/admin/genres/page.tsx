"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";
import { Pagination, usePagination } from "@/components/ui/pagination";
import { AXIOS_API, GenreItem } from "@/api/api.service";
import { Music, Plus, Search, Edit, Trash2, Loader2, X } from "lucide-react";

const PRESET_COLORS = [
  "#1db954",
  "#e91429",
  "#0d73ec",
  "#dc148c",
  "#bc5900",
  "#8400e7",
  "#477d95",
  "#503750",
];

export default function AdminGenres() {
  const { confirm, ConfirmDialog } = useConfirmDialog();
  const [genres, setGenres] = useState<GenreItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchReady, setSearchReady] = useState(false);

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

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingGenre, setEditingGenre] = useState<GenreItem | null>(null);
  const [name, setName] = useState("");
  const [color, setColor] = useState("#1db954");
  const [description, setDescription] = useState("");

  const fetchGenres = useCallback(async (q?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await AXIOS_API.GENRE.getAll(q);
      if (res.result?.status && res.data) {
        setGenres(res.data);
      } else {
        setError(res.result?.responseMessage || "Failed to load genres.");
      }
    } catch {
      setError("Cannot reach backend server to load genres.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!searchReady) return;
    const timer = setTimeout(() => {
      fetchGenres(searchTerm);
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchGenres, searchTerm, searchReady]);

  const openCreateModal = () => {
    setEditingGenre(null);
    setName("");
    setColor("#1db954");
    setDescription("");
    setError(null);
    setShowModal(true);
  };

  const openEditModal = (g: GenreItem) => {
    setEditingGenre(g);
    setName(g.name);
    setColor(g.color || "#1db954");
    setDescription(g.description || "");
    setError(null);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Genre name is required.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const payload = { name: name.trim(), color, description: description.trim() };
      const res = editingGenre
        ? await AXIOS_API.GENRE.update(editingGenre.id, payload)
        : await AXIOS_API.GENRE.create(payload);

      if (!res.result?.status) {
        setError(res.result?.responseMessage || "Operation failed.");
        return;
      }
      setShowModal(false);
      await fetchGenres(searchTerm);
    } catch {
      setError("Failed to save genre.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (genre: GenreItem) => {
    await confirm({
      title: "Delete Genre",
      description: `Are you sure you want to delete "${genre.name}"?`,
      variant: "destructive",
      confirmText: "Delete",
      onConfirm: async () => {
        const res = await AXIOS_API.GENRE.delete(genre.id);
        if (res.result?.status) {
          setGenres((prev) => prev.filter((g) => g.id !== genre.id));
        } else {
          setError(res.result?.responseMessage || "Failed to delete genre.");
        }
      },
    });
  };

  const filtered = genres;

  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedGenres,
    setCurrentPage,
    setPageSize,
    resetPage,
  } = usePagination(filtered, 12);

  useEffect(() => {
    resetPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm]);

  return (
    <div className="px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#1ed760]">
            Admin Studio
          </span>
          <h1 className="text-3xl font-black tracking-tight text-white mt-0.5">
            Genres ({genres.length})
          </h1>
        </div>
        <Button variant="spotify" onClick={openCreateModal}>
          <Plus className="h-4 w-4 mr-1.5" />
          Add Genre
        </Button>
      </div>

      {/* Search */}
      <div className="max-w-md relative flex items-center bg-[#242424] rounded-full h-10 px-4">
        <Search className="h-4 w-4 text-[#b3b3b3] mr-2.5 shrink-0" />
        <input
          type="text"
          placeholder="Search genres..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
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
          <span>Loading genres...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-[#181818] border border-white/[0.06] rounded-lg">
          <Music className="h-10 w-10 text-[#b3b3b3] mx-auto mb-3" />
          <p className="text-white font-bold">No genres yet</p>
          <p className="text-sm text-[#b3b3b3] mt-1 mb-4">
            Create your first music genre to categorize tracks.
          </p>
          <Button variant="spotify" size="sm" onClick={openCreateModal}>
            <Plus className="h-4 w-4 mr-1.5" />
            Add Genre
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {paginatedGenres.map((genre) => (
            <div
              key={genre.id}
              className="group bg-[#181818] hover:bg-[#222222] border border-white/[0.06] rounded-lg p-5 transition-colors flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-11 h-11 rounded-md flex items-center justify-center shrink-0 shadow"
                    style={{ backgroundColor: genre.color || "#1db954" }}
                  >
                    <Music className="h-5 w-5 text-white" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-white truncate">
                      {genre.name}
                    </h3>
                    <p className="text-xs text-[#b3b3b3]">
                      {genre.songCount || 0} songs
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => openEditModal(genre)}
                    className="p-1.5 rounded-md text-[#b3b3b3] hover:text-white hover:bg-white/10"
                    title="Edit"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(genre)}
                    className="p-1.5 rounded-md text-[#b3b3b3] hover:text-[#f15e6c] hover:bg-[#f15e6c]/10"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {genre.description && (
                <p className="text-xs text-[#b3b3b3] line-clamp-2 leading-relaxed">
                  {genre.description}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalItems={filtered.length}
          pageSize={pageSize}
          pageSizeOptions={[12, 24, 48]}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
          itemLabel="genres"
        />
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#181818] border border-white/10 rounded-xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">
                {editingGenre ? "Edit Genre" : "Add New Genre"}
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-[#b3b3b3] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] block">
                  Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Pop, Hip-Hop, Indie"
                  className="w-full form-input-enhanced"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] block">
                  Accent Color
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {PRESET_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`w-8 h-8 rounded-full transition-transform ${
                        color === c ? "ring-2 ring-white scale-110" : "opacity-80 hover:opacity-100"
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] block">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description of this genre..."
                  className="w-full rounded-md bg-[#121212] border border-[#727272] focus:border-white p-3 text-sm text-white placeholder:text-[#a7a7a7] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="spotifySecondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="spotify" disabled={submitting}>
                  {submitting ? "Saving..." : editingGenre ? "Save Changes" : "Create Genre"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {ConfirmDialog}
    </div>
  );
}
