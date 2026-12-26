"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  AXIOS_API,
  AlbumItem,
  CollaborationInviteItem,
  GenreItem,
  SongItem,
} from "@/api/api.service";
import { uploadToCloudinary } from "@/lib/cloudinary-upload";
import { ArtistCollabPicker } from "@/components/ui/artist-collab-picker";
import { CustomSelect } from "@/components/ui/custom-select";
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
  Pencil,
  X,
  Image as ImageIcon,
  FileAudio,
  Check,
  Users,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function ArtistSongs() {
  const { confirm, ConfirmDialog } = useConfirmDialog();
  const { openDrawer } = useSongDrawer();
  const { playSong } = useMusicPlayer();
  const [songs, setSongs] = useState<SongItem[]>([]);
  const [invites, setInvites] = useState<CollaborationInviteItem[]>([]);
  const [respondingSongId, setRespondingSongId] = useState<string | null>(null);
  const [genres, setGenres] = useState<GenreItem[]>([]);
  const [albums, setAlbums] = useState<AlbumItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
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

  // Edit Pending Track Modal state
  const [editingSong, setEditingSong] = useState<SongItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editGenreId, setEditGenreId] = useState("");
  const [editAlbumId, setEditAlbumId] = useState("");
  const [editReleaseDate, setEditReleaseDate] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editLyrics, setEditLyrics] = useState("");
  const [editCollaboratorIds, setEditCollaboratorIds] = useState<string[]>([]);
  const [editCoverFile, setEditCoverFile] = useState<File | null>(null);
  const [editCoverPreview, setEditCoverPreview] = useState<string | null>(null);
  const [editAudioFile, setEditAudioFile] = useState<File | null>(null);
  const [audioProgress, setAudioProgress] = useState(0);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const fetchMySongs = useCallback(async (q?: string) => {
    setLoading(true);
    setError(null);
    try {
      const [songsRes, invitesRes] = await Promise.all([
        AXIOS_API.SONG.getMySongs(q),
        AXIOS_API.SONG.getPendingCollaborations().catch(() => null),
      ]);
      if (songsRes.result?.status && songsRes.data) {
        setSongs(songsRes.data);
      } else {
        setError(songsRes.result?.responseMessage || "Failed to load your songs.");
      }
      if (invitesRes?.result?.status && invitesRes.data) {
        setInvites(invitesRes.data);
      }
    } catch {
      setError("Cannot reach backend server to load songs.");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleRespondInvite = async (songId: string, accept: boolean) => {
    setRespondingSongId(songId);
    setError(null);
    try {
      const res = await AXIOS_API.SONG.respondCollaboration(songId, accept);
      if (res.result?.status) {
        setInvites((prev) => prev.filter((inv) => inv.songId !== songId));
        if (accept) {
          await fetchMySongs();
        }
      } else {
        setError(res.result?.responseMessage || "Failed to respond to invitation.");
      }
    } finally {
      setRespondingSongId(null);
    }
  };

  const handleLeaveCollab = async (song: SongItem) => {
    await confirm({
      title: "Leave Collaboration",
      description: `Remove your artist credit from "${song.name}"?`,
      variant: "destructive",
      confirmText: "Leave",
      onConfirm: async () => {
        const res = await AXIOS_API.SONG.leaveCollaboration(song.id);
        if (res.result?.status) {
          setSongs((prev) => prev.filter((s) => s.id !== song.id));
        } else {
          setError(res.result?.responseMessage || "Failed to leave collaboration.");
        }
      },
    });
  };

  useEffect(() => {
    if (!searchReady) return;
    const timer = setTimeout(() => {
      fetchMySongs(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchMySongs, search, searchReady]);

  useEffect(() => {
    AXIOS_API.GENRE.getAll()
      .then((res) => {
        if (res.result?.status && res.data) {
          setGenres(res.data);
        }
      })
      .catch(() => {});
    AXIOS_API.ALBUM.getMyAlbums()
      .then((res) => {
        if (res.result?.status && res.data) {
          setAlbums(res.data);
        }
      })
      .catch(() => {});
  }, []);

  const openEditModal = (song: SongItem) => {
    setEditingSong(song);
    setEditName(song.name || "");
    setEditGenreId(song.genreId || "");
    setEditAlbumId(song.albumId || "");
    setEditReleaseDate(song.releaseDate || "");
    setEditDescription(song.description || "");
    setEditLyrics(song.lyrics || "");
    const featAccepted = (song.artists || [])
      .filter((a) => a.artistRole === "FEAT")
      .map((a) => a.id);
    const featPending = (song.pendingCollaborators || []).map((a) => a.id);
    setEditCollaboratorIds(Array.from(new Set([...featAccepted, ...featPending])));
    setEditCoverFile(null);
    setEditCoverPreview(song.avatar || null);
    setEditAudioFile(null);
    setAudioProgress(0);
    setEditError(null);
  };

  const closeEditModal = () => {
    if (savingEdit) return;
    setEditingSong(null);
    setEditError(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSong) return;
    if (!editName.trim()) {
      setEditError("Track title cannot be blank.");
      return;
    }

    setSavingEdit(true);
    setEditError(null);
    setAudioProgress(0);

    try {
      let audioUrl = editingSong.audio;
      let duration = editingSong.duration;
      let avatarUrl = editingSong.avatar || undefined;

      if (editAudioFile) {
        const uploadedAudio = await uploadToCloudinary(
          editAudioFile,
          "song",
          (pct) => setAudioProgress(pct)
        );
        audioUrl = uploadedAudio.url;
        if (uploadedAudio.duration) {
          duration = uploadedAudio.duration;
        }
      }

      if (editCoverFile) {
        const uploadedCover = await uploadToCloudinary(
          editCoverFile,
          "song-avatar"
        );
        avatarUrl = uploadedCover.url;
      }

      const res = await AXIOS_API.SONG.updateByArtist(editingSong.id, {
        name: editName.trim(),
        audio: audioUrl,
        avatar: avatarUrl,
        duration,
        albumId: editAlbumId,
        genreId: editGenreId,
        description: editDescription.trim(),
        lyrics: editLyrics,
        releaseDate: editReleaseDate || undefined,
        collaboratorIds: editCollaboratorIds,
      });

      if (!res.result?.status || !res.data) {
        throw new Error(
          res.result?.responseMessage || "Failed to update track."
        );
      }

      setSongs((prev) =>
        prev.map((s) => (s.id === editingSong.id ? res.data! : s))
      );
      setEditingSong(null);
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : "Failed to update track."
      );
    } finally {
      setSavingEdit(false);
    }
  };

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

  const filtered = songs;

  const formatDuration = (sec: number) =>
    `${Math.floor((sec || 0) / 60)}:${((sec || 0) % 60).toString().padStart(2, "0")}`;

  return (
    <div className="px-4 sm:px-6 py-5 sm:py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#1ed760]">
            Sublime for Artists
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-0.5">
            My Songs ({songs.length})
          </h1>
          <p className="text-xs text-[#b3b3b3] mt-1">
            Tracks in <span className="text-amber-400 font-semibold">Pending</span> status can be edited before admin approval.
          </p>
        </div>
        <Button variant="spotify" asChild>
          <Link href="/artist/upload">
            <Upload className="h-4 w-4 mr-1.5" />
            Upload Track
          </Link>
        </Button>
      </div>

      <div className="w-full sm:max-w-md relative flex items-center bg-[#242424] rounded-full h-10 px-4">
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

      {/* Pending Collaboration Invitations */}
      {invites.length > 0 && (
        <div className="bg-[#181818] border border-[#1ed760]/30 rounded-xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#1ed760]" />
            <h2 className="text-sm font-extrabold text-white">
              Collaboration Invitations ({invites.length})
            </h2>
          </div>
          <div className="space-y-2">
            {invites.map((inv) => (
              <div
                key={inv.ownId}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg bg-white/[0.04] border border-white/[0.06]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      if (!inv.audio) return;
                      const playable = {
                        id: inv.songId,
                        title: inv.songName,
                        artist: inv.invitedByName,
                        album: "Collaboration Invite",
                        duration: inv.duration || 0,
                        audioUrl: inv.audio,
                        coverUrl: inv.songAvatar || "",
                      };
                      playSong(playable);
                      openDrawer(playable);
                    }}
                    className="w-11 h-11 rounded bg-[#282828] overflow-hidden shrink-0 flex items-center justify-center relative group"
                    title="Preview track"
                  >
                    {inv.songAvatar ? (
                      <img
                        src={inv.songAvatar}
                        alt={inv.songName}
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
                    <p className="text-sm font-bold text-white truncate">
                      {inv.songName}
                    </p>
                    <p className="text-xs text-[#b3b3b3] truncate">
                      Invited by <span className="text-white font-semibold">{inv.invitedByName}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    variant="spotify"
                    size="sm"
                    disabled={respondingSongId === inv.songId}
                    onClick={() => handleRespondInvite(inv.songId, true)}
                    className="h-8 px-4 text-xs"
                  >
                    <Check className="h-3.5 w-3.5 mr-1" />
                    Accept
                  </Button>
                  <Button
                    type="button"
                    variant="spotifySecondary"
                    size="sm"
                    disabled={respondingSongId === inv.songId}
                    onClick={() => handleRespondInvite(inv.songId, false)}
                    className="h-8 px-4 text-xs"
                  >
                    <X className="h-3.5 w-3.5 mr-1" />
                    Decline
                  </Button>
                </div>
              </div>
            ))}
          </div>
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
            Upload your first track with cover art to Cloudinary.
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
          <div className="hidden md:grid md:grid-cols-[1.8fr_1fr_90px_100px_100px] gap-4 px-5 py-3 border-b border-white/10 text-xs font-bold uppercase tracking-wider text-[#b3b3b3]">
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
                className="flex flex-col gap-2.5 md:grid md:grid-cols-[1.8fr_1fr_90px_100px_100px] md:items-center md:gap-4 px-4 sm:px-5 py-3 hover:bg-white/[0.04] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      const playableList = filteredSongs.map((item) => ({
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
                    <div className="flex items-center gap-1.5 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {song.name}
                      </p>
                      {song.isMainArtist === false && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 shrink-0">
                          Collab
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#b3b3b3] truncate">
                      {song.artistName}
                      {song.pendingCollaborators && song.pendingCollaborators.length > 0 && (
                        <span className="text-amber-400">
                          {" "}
                          • {song.pendingCollaborators.length} invite pending
                        </span>
                      )}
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

                <div className="flex items-center justify-end gap-1">
                  {song.isMainArtist !== false ? (
                    <>
                      {song.status === 0 && (
                        <button
                          type="button"
                          onClick={() => openEditModal(song)}
                          title="Edit pending track"
                          className="p-1.5 rounded-md text-[#b3b3b3] hover:text-[#1ed760] hover:bg-[#1ed760]/15 transition-colors"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(song)}
                        title="Delete"
                        className="p-1.5 rounded-md text-[#b3b3b3] hover:text-[#f15e6c] hover:bg-[#f15e6c]/15 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleLeaveCollab(song)}
                      title="Leave collaboration credits"
                      className="p-1.5 rounded-md text-[#b3b3b3] hover:text-[#f15e6c] hover:bg-[#f15e6c]/15 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Edit Pending Track Modal */}
      {editingSong && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
          <div
            onClick={closeEditModal}
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[90dvh] bg-[#181818] border border-white/10 rounded-xl shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <div>
                <h2 className="text-lg font-bold text-white">Edit Pending Track</h2>
                <p className="text-xs text-[#b3b3b3]">
                  Update metadata, cover art, or replace audio before admin approval.
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditModal}
                disabled={savingEdit}
                className="w-8 h-8 rounded-full text-[#b3b3b3] hover:text-white hover:bg-white/10 flex items-center justify-center"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveEdit}
              className="flex-1 overflow-y-auto p-5 space-y-5"
            >
              {editError && (
                <div className="p-3 rounded-md bg-[#f15e6c]/15 border border-[#f15e6c]/40 text-xs text-[#f15e6c]">
                  {editError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="group cursor-pointer flex flex-col items-center justify-center aspect-square rounded-lg border-2 border-dashed border-white/15 hover:border-[#1ed760] bg-[#121212] overflow-hidden relative transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    disabled={savingEdit}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        setEditCoverFile(f);
                        setEditCoverPreview(URL.createObjectURL(f));
                      }
                    }}
                    className="hidden"
                  />
                  {editCoverPreview ? (
                    <img
                      src={editCoverPreview}
                      alt="Cover preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-3">
                      <ImageIcon className="h-7 w-7 text-[#b3b3b3] group-hover:text-[#1ed760] mx-auto mb-1.5" />
                      <p className="text-xs font-bold text-white">Change Cover</p>
                    </div>
                  )}
                </label>

                <div className="sm:col-span-2 space-y-3.5">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-[#b3b3b3] block">
                      Track Title <span className="text-[#f15e6c]">*</span>
                    </label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      disabled={savingEdit}
                      className="h-11 w-full rounded-lg bg-[#121212] border border-white/10 hover:border-white/25 focus:border-[#1ed760] focus:ring-1 focus:ring-[#1ed760] px-3.5 text-sm text-white placeholder:text-[#7a7a7a] focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-[#b3b3b3] block">
                        Genre
                      </label>
                      <CustomSelect
                        value={editGenreId}
                        onChange={setEditGenreId}
                        disabled={savingEdit}
                        placeholder="No genre"
                        options={[
                          { value: "", label: "No genre" },
                          ...genres.map((g) => ({ value: g.id, label: g.name })),
                        ]}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-[#b3b3b3] block">
                        Album
                      </label>
                      <CustomSelect
                        value={editAlbumId}
                        onChange={setEditAlbumId}
                        disabled={savingEdit}
                        placeholder="Single (no album)"
                        options={[
                          { value: "", label: "Single (no album)" },
                          ...albums.map((a) => ({ value: a.id, label: a.title })),
                        ]}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-[#b3b3b3] block">
                      Release Date
                    </label>
                    <input
                      type="date"
                      value={editReleaseDate}
                      onChange={(e) => setEditReleaseDate(e.target.value)}
                      disabled={savingEdit}
                      style={{ colorScheme: "dark" }}
                      className="h-11 w-full rounded-lg bg-[#121212] border border-white/10 hover:border-white/25 focus:border-[#1ed760] focus:ring-1 focus:ring-[#1ed760] px-3.5 text-sm text-white focus:outline-none transition-colors"
                    />
                  </div>

                  {/* Optional Audio Replacement */}
                  <label className="cursor-pointer flex items-center gap-3 p-3 rounded-lg border border-dashed border-white/15 hover:border-[#1ed760] bg-[#121212] transition-colors">
                    <input
                      type="file"
                      accept="audio/*"
                      disabled={savingEdit}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) setEditAudioFile(f);
                      }}
                      className="hidden"
                    />
                    <FileAudio className="h-5 w-5 text-[#1ed760] shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-white truncate">
                        {editAudioFile
                          ? editAudioFile.name
                          : "Replace Audio File (optional)"}
                      </p>
                      <p className="text-[11px] text-[#b3b3b3]">
                        {editAudioFile
                          ? `${(editAudioFile.size / (1024 * 1024)).toFixed(2)} MB`
                          : "MP3, WAV, OGG, FLAC, M4A (Unlimited size)"}
                      </p>
                    </div>
                  </label>

                  {savingEdit && editAudioFile && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] text-[#b3b3b3]">
                        <span>Uploading replacement audio...</span>
                        <span className="text-[#1ed760] font-bold">
                          {audioProgress}%
                        </span>
                      </div>
                      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#1ed760] transition-all"
                          style={{ width: `${audioProgress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <ArtistCollabPicker
                selectedIds={editCollaboratorIds}
                onChange={setEditCollaboratorIds}
                disabled={savingEdit}
              />

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#b3b3b3] block">
                  Description
                </label>
                <input
                  type="text"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  disabled={savingEdit}
                  placeholder="Short story or credits..."
                  className="h-11 w-full rounded-lg bg-[#121212] border border-white/10 hover:border-white/25 focus:border-[#1ed760] focus:ring-1 focus:ring-[#1ed760] px-3.5 text-sm text-white placeholder:text-[#7a7a7a] focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#b3b3b3] block">
                  Lyrics
                </label>
                <textarea
                  rows={4}
                  value={editLyrics}
                  onChange={(e) => setEditLyrics(e.target.value)}
                  disabled={savingEdit}
                  placeholder="Song lyrics..."
                  className="w-full rounded-lg bg-[#121212] border border-white/10 hover:border-white/25 focus:border-[#1ed760] focus:ring-1 focus:ring-[#1ed760] p-3.5 text-sm text-white placeholder:text-[#7a7a7a] focus:outline-none transition-colors"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-white/10">
                <Button
                  type="button"
                  variant="spotifySecondary"
                  size="sm"
                  disabled={savingEdit}
                  onClick={closeEditModal}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="spotify" size="sm" disabled={savingEdit}>
                  {savingEdit ? (
                    <span className="flex items-center gap-1.5">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <Check className="h-4 w-4" />
                      Save Changes
                    </span>
                  )}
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
