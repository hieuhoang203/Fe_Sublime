"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PlaylistForm } from "@/components/forms/playlist-form";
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
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Playlist {
  id: string;
  name: string;
  description?: string;
  isPublic: boolean;
  isCollaborative: boolean;
  tags?: string[];
  songCount: number;
  duration: string;
  createdAt: string;
  updatedAt: string;
  owner: string;
  followers: number;
  gradient: string;
}

export default function UserPlaylists() {
  const { confirm, ConfirmDialog } = useConfirmDialog();
  const [showPlaylistForm, setShowPlaylistForm] = useState(false);
  const [editingPlaylist, setEditingPlaylist] = useState<Playlist | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");

  const [playlists, setPlaylists] = useState<Playlist[]>([
    {
      id: "1",
      name: "My Favorites",
      description: "All my favorite songs in one place",
      isPublic: true,
      isCollaborative: false,
      tags: ["favorites", "pop"],
      songCount: 24,
      duration: "1h 23m",
      createdAt: "2024-01-15",
      updatedAt: "2024-06-20",
      owner: "You",
      followers: 12,
      gradient: "from-[#1db954] to-[#064e3b]",
    },
    {
      id: "2",
      name: "Workout Mix",
      description: "High energy songs for workouts",
      isPublic: true,
      isCollaborative: true,
      tags: ["workout", "energy"],
      songCount: 18,
      duration: "1h 15m",
      createdAt: "2024-02-10",
      updatedAt: "2024-06-18",
      owner: "You",
      followers: 8,
      gradient: "from-[#e13300] to-[#7c2d12]",
    },
    {
      id: "3",
      name: "Chill Vibes",
      description: "Relaxing music for quiet moments",
      isPublic: false,
      isCollaborative: false,
      tags: ["chill", "ambient"],
      songCount: 32,
      duration: "2h 45m",
      createdAt: "2024-03-05",
      updatedAt: "2024-06-15",
      owner: "You",
      followers: 0,
      gradient: "from-[#0d73ec] to-[#1e1b4b]",
    },
    {
      id: "4",
      name: "Party Hits",
      description: "The best party songs for any occasion",
      isPublic: true,
      isCollaborative: true,
      tags: ["party", "dance"],
      songCount: 28,
      duration: "1h 52m",
      createdAt: "2024-04-12",
      updatedAt: "2024-06-22",
      owner: "You",
      followers: 25,
      gradient: "from-[#c026d3] to-[#4c1d95]",
    },
  ]);

  const filteredPlaylists = playlists.filter((playlist) => {
    const matchesSearch =
      playlist.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      playlist.description?.toLowerCase().includes(searchTerm.toLowerCase());
    if (filterType === "public") return matchesSearch && playlist.isPublic;
    if (filterType === "private") return matchesSearch && !playlist.isPublic;
    if (filterType === "collaborative")
      return matchesSearch && playlist.isCollaborative;
    return matchesSearch;
  });

  const handleDeletePlaylist = async (playlistId: string) => {
    await confirm({
      title: "Delete Playlist",
      description:
        "Are you sure you want to delete this playlist? This action cannot be undone.",
      variant: "destructive",
      confirmText: "Delete",
      onConfirm: () => {
        setPlaylists((prev) => prev.filter((p) => p.id !== playlistId));
      },
    });
  };

  const handlePlaylistSubmit = (data: any) => {
    if (editingPlaylist) {
      setPlaylists((prev) =>
        prev.map((p) => (p.id === editingPlaylist.id ? { ...p, ...data } : p))
      );
    } else {
      const newPlaylist: Playlist = {
        id: Date.now().toString(),
        ...data,
        songCount: 0,
        duration: "0m",
        createdAt: new Date().toISOString().split("T")[0],
        updatedAt: new Date().toISOString().split("T")[0],
        owner: "You",
        followers: 0,
        gradient: "from-[#1db954] to-[#1e3a8a]",
      };
      setPlaylists((prev) => [newPlaylist, ...prev]);
    }
    setShowPlaylistForm(false);
    setEditingPlaylist(null);
  };

  return (
    <div className="px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Playlists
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
        <div className="flex items-center gap-2">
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

        <div className="relative flex items-center bg-[#242424] rounded-full h-9 px-3.5 w-64">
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

      {/* Spotify Media Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {filteredPlaylists.map((playlist) => (
          <div
            key={playlist.id}
            className="group spotify-media-card flex flex-col justify-between"
          >
            <div>
              <div className="relative aspect-square w-full mb-3 rounded-md overflow-hidden shadow-lg">
                <Link href={`/user/playlist/${playlist.id}`}>
                  <div
                    className={cn(
                      "w-full h-full bg-gradient-to-br flex items-center justify-center",
                      playlist.gradient
                    )}
                  >
                    <Music className="h-14 w-14 text-white/85" />
                  </div>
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
                  onClick={() => handleDeletePlaylist(playlist.id)}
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

      <PlaylistForm
        open={showPlaylistForm}
        onOpenChange={setShowPlaylistForm}
        onSubmit={handlePlaylistSubmit}
        initialData={editingPlaylist || undefined}
        loading={false}
      />

      {ConfirmDialog}
    </div>
  );
}
