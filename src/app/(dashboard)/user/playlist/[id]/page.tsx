"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  AXIOS_API,
  PlaylistItem,
  PlaylistSongItem,
  SongItem,
} from "@/api/api.service";
import { useSongDrawer } from "@/contexts/song-drawer-context";
import { useMusicPlayer, Song } from "@/contexts/music-player-context";
import { ArtistLinks } from "@/components/ui/artist-links";
import { Button } from "@/components/ui/button";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";
import { PlaylistForm, PlaylistFormData } from "@/components/forms/playlist-form";
import {
  Play,
  Pause,
  Heart,
  Plus,
  Edit,
  Trash2,
  Clock,
  Users,
  Globe,
  Lock,
  Music,
  Search,
  Loader2,
  X,
  Check,
  ArrowLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";

function mapPlaylistSong(item: PlaylistSongItem): Song {
  return {
    id: item.id,
    title: item.title || item.name,
    artist: item.artist || "Unknown Artist",
    artists: item.artists,
    album: item.album || "Single",
    duration: item.duration || 0,
    audioUrl: item.audioUrl,
    coverUrl: item.coverUrl || "",
    isLiked: item.isLiked,
    genre: item.genre || undefined,
    lyrics: item.lyrics || undefined,
  };
}

export default function PlaylistDetail() {
  const params = useParams();
  const router = useRouter();
  const playlistId = params.id as string;
  const { confirm, ConfirmDialog } = useConfirmDialog();
  const { openDrawer } = useSongDrawer();
  const { currentSong, isPlaying, playSong, isSongLiked, toggleSongLike } =
    useMusicPlayer();

  const [playlist, setPlaylist] = useState<PlaylistItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Edit Playlist modal
  const [showEditForm, setShowEditForm] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  // Add Songs drawer/picker
  const [showAddPicker, setShowAddPicker] = useState(false);
  const [catalogSongs, setCatalogSongs] = useState<SongItem[]>([]);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [addingSongId, setAddingSongId] = useState<string | null>(null);

  const loadPlaylist = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await AXIOS_API.PLAYLIST.getDetail(playlistId);
      if (res.result?.status && res.data) {
        setPlaylist(res.data);
      } else {
        setError(res.result?.responseMessage || "Playlist not found.");
      }
    } catch {
      setError("Failed to load playlist.");
    } finally {
      setLoading(false);
    }
  }, [playlistId]);

  useEffect(() => {
    loadPlaylist();
  }, [loadPlaylist]);

  const openAddSongs = async () => {
    setShowAddPicker(true);
    if (catalogSongs.length === 0) {
      const res = await AXIOS_API.SONG.getPublicApproved().catch(() => null);
      if (res?.result?.status && res.data) {
        setCatalogSongs(res.data);
      }
    }
  };

  const handleAddSong = async (songId: string) => {
    setAddingSongId(songId);
    try {
      const res = await AXIOS_API.PLAYLIST_SONG.add(playlistId, songId);
      if (res.result?.status && res.data) {
        setPlaylist(res.data);
      }
    } finally {
      setAddingSongId(null);
    }
  };

  const handleRemoveSong = async (e: React.MouseEvent, song: PlaylistSongItem) => {
    e.stopPropagation();
    await confirm({
      title: "Remove Song",
      description: `Remove "${song.title}" from "${playlist?.name}"?`,
      variant: "destructive",
      confirmText: "Remove",
      onConfirm: async () => {
        const res = await AXIOS_API.PLAYLIST_SONG.remove(playlistId, song.id);
        if (res.result?.status && res.data) {
          setPlaylist(res.data);
        }
      },
    });
  };

  const handleLikeSong = async (e: React.MouseEvent, songId: string) => {
    e.stopPropagation();
    const liked = await toggleSongLike(songId);
    setPlaylist((prev) =>
      prev
        ? {
            ...prev,
            songs: (prev.songs || []).map((s) =>
              s.id === songId ? { ...s, isLiked: liked } : s
            ),
          }
        : prev
    );
  };

  const handleUpdatePlaylist = async (data: PlaylistFormData) => {
    setSavingEdit(true);
    try {
      const res = await AXIOS_API.PLAYLIST.update(playlistId, data);
      if (res.result?.status && res.data) {
        setPlaylist(res.data);
        setShowEditForm(false);
      }
    } finally {
      setSavingEdit(false);
    }
  };

  const formatTime = (sec: number) =>
    `${Math.floor((sec || 0) / 60)}:${((sec || 0) % 60)
      .toString()
      .padStart(2, "0")}`;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-[#b3b3b3] gap-2">
        <Loader2 className="h-5 w-5 animate-spin text-[#1ed760]" />
        <span>Loading playlist...</span>
      </div>
    );
  }

  if (error || !playlist) {
    return (
      <div className="px-6 py-20 text-center space-y-4">
        <Music className="h-12 w-12 text-[#b3b3b3] mx-auto" />
        <h1 className="text-xl font-bold text-white">
          {error || "Playlist not found"}
        </h1>
        <Button variant="spotifySecondary" onClick={() => router.push("/user/playlists")}>
          <ArrowLeft className="h-4 w-4 mr-1.5" />
          Back to Playlists
        </Button>
      </div>
    );
  }

  const songs = playlist.songs || [];
  const filteredSongs = songs.filter(
    (s) =>
      (s.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.artist || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.album || "").toLowerCase().includes(searchTerm.toLowerCase())
  );
  const playableList = filteredSongs.map(mapPlaylistSong);
  const songIdsInPlaylist = new Set(songs.map((s) => s.id));
  const filteredCatalog = catalogSongs.filter((s) =>
    `${s.name} ${s.artistName} ${s.genreName || ""}`
      .toLowerCase()
      .includes(catalogSearch.toLowerCase())
  );

  return (
    <div className="min-h-full bg-[#121212]">
      {/* Header Banner */}
      <div className="bg-gradient-to-b from-[#1e4631]/70 via-[#182920] to-[#121212] px-6 pt-8 pb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6">
          <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-lg bg-[#282828] overflow-hidden flex items-center justify-center shadow-2xl shrink-0">
            {playlist.coverImage ? (
              <img
                src={playlist.coverImage}
                alt={playlist.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#1db954] to-[#064e3b] flex items-center justify-center">
                <Music className="h-20 w-20 text-white/85" />
              </div>
            )}
          </div>

          <div className="space-y-2 min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/85">
              {playlist.isPublic ? (
                <Globe className="h-3.5 w-3.5 text-[#1ed760]" />
              ) : (
                <Lock className="h-3.5 w-3.5 text-[#b3b3b3]" />
              )}
              <span>{playlist.isPublic ? "Public Playlist" : "Private Playlist"}</span>
              {playlist.isCollaborative && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 normal-case">
                  <Users className="h-3 w-3" /> Collaborative
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white truncate">
              {playlist.name}
            </h1>

            {playlist.description && (
              <p className="text-sm text-white/75 line-clamp-2">
                {playlist.description}
              </p>
            )}

            <p className="text-xs text-white/80 pt-1">
              <span className="font-bold text-white">{playlist.owner}</span> •{" "}
              {playlist.songCount} {playlist.songCount === 1 ? "song" : "songs"} •{" "}
              {playlist.duration}
            </p>

            {playlist.tags && playlist.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {playlist.tags.map((t) => (
                  <span
                    key={t}
                    className="px-2.5 py-0.5 rounded-full bg-white/10 text-[11px] text-white"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={playableList.length === 0}
            onClick={() => {
              if (playableList[0]) {
                playSong(playableList[0], playableList);
                openDrawer(playableList[0]);
              }
            }}
            className="w-14 h-14 rounded-full bg-[#1ed760] hover:bg-[#3be477] hover:scale-105 text-black flex items-center justify-center shadow-lg transition-transform disabled:opacity-40"
          >
            {isPlaying &&
            playableList.some((s) => s.id === currentSong?.id) ? (
              <Pause className="h-6 w-6 fill-current" />
            ) : (
              <Play className="h-6 w-6 fill-current ml-0.5" />
            )}
          </button>

          {(playlist.isOwner || playlist.isCollaborative) && (
            <Button variant="spotifySecondary" size="sm" onClick={openAddSongs}>
              <Plus className="h-4 w-4 mr-1.5" />
              Add Songs
            </Button>
          )}

          {playlist.isOwner && (
            <Button
              variant="spotifySecondary"
              size="sm"
              onClick={() => setShowEditForm(true)}
            >
              <Edit className="h-4 w-4 mr-1.5" />
              Edit
            </Button>
          )}
        </div>

        <div className="relative flex items-center bg-[#242424] rounded-full h-9 px-3.5 w-full sm:w-64">
          <Search className="h-4 w-4 text-[#b3b3b3] mr-2 shrink-0" />
          <input
            type="text"
            placeholder="Search in playlist..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-transparent text-xs text-white placeholder:text-[#b3b3b3] focus:outline-none"
          />
        </div>
      </div>

      {/* Add Songs Picker Panel */}
      {showAddPicker && (
        <div className="mx-6 mb-5 p-4 rounded-xl bg-[#181818] border border-white/10 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white">
              Add Published Songs to &ldquo;{playlist.name}&rdquo;
            </h3>
            <button
              type="button"
              onClick={() => setShowAddPicker(false)}
              className="text-[#b3b3b3] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <input
            type="text"
            value={catalogSearch}
            onChange={(e) => setCatalogSearch(e.target.value)}
            placeholder="Search published songs..."
            className="w-full h-10 px-3.5 rounded-lg bg-[#121212] border border-white/10 focus:border-[#1ed760] text-xs text-white placeholder:text-[#7a7a7a] focus:outline-none"
          />
          <div className="max-h-60 overflow-y-auto space-y-1">
            {filteredCatalog.length === 0 ? (
              <p className="text-xs text-[#b3b3b3] text-center py-6">
                No published songs available on Sublime yet.
              </p>
            ) : (
              filteredCatalog.map((s) => {
                const alreadyAdded = songIdsInPlaylist.has(s.id);
                return (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg hover:bg-white/[0.06]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded bg-[#282828] overflow-hidden shrink-0 flex items-center justify-center">
                        {s.avatar ? (
                          <img
                            src={s.avatar}
                            alt={s.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Music className="h-4 w-4 text-[#b3b3b3]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {s.name}
                        </p>
                        <p className="text-xs text-[#b3b3b3] truncate">
                          {s.artistName}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={alreadyAdded || addingSongId === s.id}
                      onClick={() => handleAddSong(s.id)}
                      className={cn(
                        "px-3 py-1 rounded-full text-xs font-bold transition-colors shrink-0",
                        alreadyAdded
                          ? "bg-white/10 text-[#1ed760]"
                          : "bg-[#1ed760] hover:bg-[#3be477] text-black"
                      )}
                    >
                      {alreadyAdded ? (
                        <span className="flex items-center gap-1">
                          <Check className="h-3 w-3" /> Added
                        </span>
                      ) : addingSongId === s.id ? (
                        "Adding..."
                      ) : (
                        "+ Add"
                      )}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Track List */}
      <div className="px-6 pb-8">
        {filteredSongs.length === 0 ? (
          <div className="text-center py-16 bg-[#181818] border border-white/[0.06] rounded-xl space-y-3">
            <Music className="h-10 w-10 text-[#b3b3b3] mx-auto" />
            <p className="text-white font-bold">
              {songs.length === 0 ? "This playlist is empty" : "No matching songs"}
            </p>
            <p className="text-xs text-[#b3b3b3]">
              {songs.length === 0
                ? "Add published tracks from Sublime to start listening."
                : "Try another search query."}
            </p>
            {songs.length === 0 && (playlist.isOwner || playlist.isCollaborative) && (
              <Button variant="spotify" size="sm" onClick={openAddSongs}>
                <Plus className="h-4 w-4 mr-1.5" />
                Add Songs
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-[28px_1fr_92px] md:grid-cols-[32px_1fr_1fr_110px] items-center gap-3 md:gap-4 px-3 md:px-4 py-2 border-b border-white/10 text-xs font-medium text-[#b3b3b3] uppercase tracking-wider">
              <span className="text-center">#</span>
              <span>Title</span>
              <span className="hidden md:block">Album</span>
              <span className="flex justify-end">
                <Clock className="h-4 w-4" />
              </span>
            </div>

            <div className="mt-2 space-y-0.5">
              {filteredSongs.map((song, idx) => {
                const playable = playableList[idx];
                const isActive = currentSong?.id === song.id;
                return (
                  <div
                    key={song.id}
                    onClick={() => {
                      playSong(playable, playableList);
                      openDrawer(playable);
                    }}
                    className="group grid grid-cols-[28px_1fr_92px] md:grid-cols-[32px_1fr_1fr_110px] items-center gap-3 md:gap-4 px-3 md:px-4 py-2 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-center">
                      <span
                        className={cn(
                          "text-sm group-hover:hidden",
                          isActive ? "text-[#1ed760] font-bold" : "text-[#b3b3b3]"
                        )}
                      >
                        {idx + 1}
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
                            artists={playable.artists}
                            fallbackName={song.artist}
                            fallbackId={song.artistId}
                          />
                        </div>
                      </div>
                    </div>

                    <span className="hidden md:block text-sm text-[#b3b3b3] truncate">
                      {song.album}
                    </span>

                    <div className="flex items-center justify-end gap-2.5">
                      <button
                        type="button"
                        onClick={(e) => handleLikeSong(e, song.id)}
                        className={cn(
                          "transition-colors",
                          isSongLiked(song.id)
                            ? "text-[#1ed760]"
                            : "text-[#b3b3b3] hover:text-white opacity-0 group-hover:opacity-100"
                        )}
                        title="Like"
                      >
                        <Heart
                          className={cn(
                            "h-4 w-4",
                            isSongLiked(song.id) && "fill-current"
                          )}
                        />
                      </button>
                      <span className="text-xs text-[#b3b3b3] tabular-nums">
                        {formatTime(song.duration)}
                      </span>
                      {(playlist.isOwner || playlist.isCollaborative) && (
                        <button
                          type="button"
                          onClick={(e) => handleRemoveSong(e, song)}
                          className="text-[#b3b3b3] hover:text-[#f15e6c] opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Remove from playlist"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <PlaylistForm
        open={showEditForm}
        onOpenChange={setShowEditForm}
        onSubmit={handleUpdatePlaylist}
        initialData={{
          id: playlist.id,
          name: playlist.name,
          description: playlist.description,
          coverImage: playlist.coverImage || "",
          isPublic: playlist.isPublic,
          isCollaborative: playlist.isCollaborative,
          tags: playlist.tags,
        }}
        loading={savingEdit}
      />

      {ConfirmDialog}
    </div>
  );
}
