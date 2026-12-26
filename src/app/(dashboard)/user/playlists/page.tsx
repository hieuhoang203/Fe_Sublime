"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";
import { AXIOS_API, PlaylistItem } from "@/api/api.service";
import { Button } from "@/components/ui/button";
import { PlaylistForm, PlaylistFormData } from "@/components/forms/playlist-form";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Music,
  Plus,
  Edit,
  Trash2,
  Play,
  Search,
  Lock,
  Globe,
  Users,
  Loader2,
  ListMusic,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function UserPlaylists() {
  const { isAuthenticated } = useAuth();
  const { confirm, ConfirmDialog } = useConfirmDialog();
  const [showPlaylistForm, setShowPlaylistForm] = useState(false);
  const [editingPlaylist, setEditingPlaylist] = useState<PlaylistItem | null>(
    null
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [playlists, setPlaylists] = useState<PlaylistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPlaylists = useCallback(async () => {
    if (!isAuthenticated) {
      setPlaylists([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await AXIOS_API.PLAYLIST.getMyPlaylists();
      if (res.result?.status && res.data) {
        setPlaylists(res.data);
      } else {
        setError(res.result?.responseMessage || "Failed to load playlists.");
      }
    } catch {
      setError("Cannot reach backend server to load playlists.");
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchPlaylists();
  }, [fetchPlaylists]);

  const filteredPlaylists = playlists.filter((playlist) => {
    const matchesSearch =
      playlist.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (playlist.description || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
    if (filterType === "public") return matchesSearch && playlist.isPublic;
    if (filterType === "private") return matchesSearch && !playlist.isPublic;
    if (filterType === "collaborative")
      return matchesSearch && playlist.isCollaborative;
    return matchesSearch;
  });

  const handleDeletePlaylist = async (playlist: PlaylistItem) => {
    await confirm({
      title: "Delete Playlist",
      description: `Are you sure you want to delete "${playlist.name}"? This action cannot be undone.`,
      variant: "destructive",
      confirmText: "Delete",
      onConfirm: async () => {
        const res = await AXIOS_API.PLAYLIST.delete(playlist.id);
        if (res.result?.status) {
          setPlaylists((prev) => prev.filter((p) => p.id !== playlist.id));
        } else {
          setError(res.result?.responseMessage || "Failed to delete playlist.");
        }
      },
    });
  };

  const handlePlaylistSubmit = async (data: PlaylistFormData) => {
    setSaving(true);
    setError(null);
    try {
      const res = editingPlaylist
        ? await AXIOS_API.PLAYLIST.update(editingPlaylist.id, data)
        : await AXIOS_API.PLAYLIST.create(data);

      if (!res.result?.status || !res.data) {
        setError(res.result?.responseMessage || "Failed to save playlist.");
        return;
      }

      if (editingPlaylist) {
        setPlaylists((prev) =>
          prev.map((p) => (p.id === editingPlaylist.id ? res.data! : p))
        );
      } else {
        setPlaylists((prev) => [res.data!, ...prev]);
      }
      setShowPlaylistForm(false);
      setEditingPlaylist(null);
    } catch {
      setError("Cannot reach backend server to save playlist.");
    } finally {
      setSaving(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="px-6 py-16 text-center space-y-4">
        <ListMusic className="h-12 w-12 text-[#b3b3b3] mx-auto" />
        <h1 className="text-2xl font-extrabold text-white">Your Playlists</h1>
        <p className="text-sm text-[#b3b3b3] max-w-md mx-auto">
          Sign in to create, edit, and organize your personal music playlists.
        </p>
        <Button variant="spotify" asChild>
          <Link href="/login">Log in</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Playlists ({playlists.length})
          </h1>
          <p className="text-sm text-[#b3b3b3] mt-1">
            Create, organize, and share your collections
          </p>
        </div>
        <Button
          variant="spotify"
          onClick={() => {
            setEditingPlaylist(null);
            setShowPlaylistForm(true);
          }}
        >
          <Plus className="h-4 w-4 mr-1.5" />
          Create Playlist
        </Button>
      </div>

      {/* Filter Pills + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: "All" },
            { id: "public", label: "Public" },
            { id: "private", label: "Private" },
            { id: "collaborative", label: "Collaborative" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterType(f.id)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors",
                filterType === f.id
                  ? "bg-white text-black"
                  : "bg-[#232323] text-white hover:bg-[#2a2a2a]"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative flex items-center bg-[#242424] rounded-full h-9 px-3.5 w-full sm:w-64">
          <Search className="h-4 w-4 text-[#b3b3b3] mr-2 shrink-0" />
          <input
            type="text"
            placeholder="Search playlists..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-transparent text-xs text-white placeholder:text-[#b3b3b3] focus:outline-none"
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
          <span>Loading playlists...</span>
        </div>
      ) : filteredPlaylists.length === 0 ? (
        <div className="text-center py-16 bg-[#181818] border border-white/[0.06] rounded-xl space-y-3">
          <ListMusic className="h-10 w-10 text-[#b3b3b3] mx-auto" />
          <p className="text-white font-bold">
            {playlists.length === 0
              ? "You haven't created any playlists yet"
              : "No matching playlists"}
          </p>
          <p className="text-xs text-[#b3b3b3]">
            {playlists.length === 0
              ? "Click Create Playlist to start building your first collection."
              : "Try another keyword or filter."}
          </p>
          {playlists.length === 0 && (
            <Button
              variant="spotify"
              size="sm"
              onClick={() => {
                setEditingPlaylist(null);
                setShowPlaylistForm(true);
              }}
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Create First Playlist
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {filteredPlaylists.map((playlist) => (
            <div
              key={playlist.id}
              className="group spotify-media-card flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-square w-full mb-3 rounded-md overflow-hidden shadow-lg bg-[#282828]">
                  <Link href={`/user/playlist/${playlist.id}`}>
                    {playlist.coverImage ? (
                      <img
                        src={playlist.coverImage}
                        alt={playlist.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#1db954] to-[#064e3b] flex items-center justify-center">
                        <Music className="h-14 w-14 text-white/85" />
                      </div>
                    )}
                  </Link>
                  <Link
                    href={`/user/playlist/${playlist.id}`}
                    className="spotify-play-fab absolute bottom-2 right-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0"
                  >
                    <Play className="h-5 w-5 fill-current ml-0.5" />
                  </Link>
                </div>

                <Link href={`/user/playlist/${playlist.id}`}>
                  <h3 className="text-sm font-bold text-white truncate hover:underline">
                    {playlist.name}
                  </h3>
                </Link>
                <p className="text-xs text-[#b3b3b3] line-clamp-2 mt-1">
                  {playlist.description || `${playlist.songCount} songs`}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 mt-3 border-t border-white/[0.06] text-[#b3b3b3]">
                <div className="flex items-center gap-1.5 text-[11px]">
                  {playlist.isPublic ? (
                    <Globe className="h-3.5 w-3.5 text-[#1ed760]" />
                  ) : (
                    <Lock className="h-3.5 w-3.5" />
                  )}
                  {playlist.isCollaborative && (
                    <Users className="h-3.5 w-3.5 text-sky-400" />
                  )}
                  <span>
                    {playlist.songCount} songs • {playlist.duration}
                  </span>
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPlaylist(playlist);
                      setShowPlaylistForm(true);
                    }}
                    className="p-1 hover:text-white"
                    title="Edit"
                  >
                    <Edit className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeletePlaylist(playlist)}
                    className="p-1 hover:text-[#f15e6c]"
                    title="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <PlaylistForm
        open={showPlaylistForm}
        onOpenChange={setShowPlaylistForm}
        onSubmit={handlePlaylistSubmit}
        initialData={
          editingPlaylist
            ? {
                id: editingPlaylist.id,
                name: editingPlaylist.name,
                description: editingPlaylist.description,
                coverImage: editingPlaylist.coverImage || "",
                isPublic: editingPlaylist.isPublic,
                isCollaborative: editingPlaylist.isCollaborative,
                tags: editingPlaylist.tags,
              }
            : undefined
        }
        loading={saving}
      />

      {ConfirmDialog}
    </div>
  );
}
