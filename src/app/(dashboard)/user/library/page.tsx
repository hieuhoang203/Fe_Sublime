"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";
import { useSongDrawer } from "@/contexts/song-drawer-context";
import { useMusicPlayer, Song } from "@/contexts/music-player-context";
import { AXIOS_API, UserLibraryPayload } from "@/api/api.service";
import { ArtistLinks } from "@/components/ui/artist-links";
import { Button } from "@/components/ui/button";
import {
  Play,
  Heart,
  Music,
  Mic2,
  Disc3,
  Plus,
  Loader2,
  ListMusic,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function UserLibrary() {
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<
    "playlists" | "artists" | "albums" | "songs"
  >("playlists");
  const { openDrawer } = useSongDrawer();
  const { playSong, toggleSongLike } = useMusicPlayer();

  const [library, setLibrary] = useState<UserLibraryPayload>({
    playlists: [],
    artists: [],
    albums: [],
    songs: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLibrary = useCallback(async () => {
    if (!isAuthenticated) {
      setLibrary({ playlists: [], artists: [], albums: [], songs: [] });
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await AXIOS_API.INTERACTION.getLibrary();
      if (res.result?.status && res.data) {
        setLibrary(res.data);
      } else {
        setError(res.result?.responseMessage || "Failed to load your library.");
      }
    } catch {
      setError("Cannot reach backend server to load library.");
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadLibrary();
  }, [loadLibrary]);

  const playableSongs: Song[] = library.songs.map((s) => ({
    id: s.id,
    title: s.name,
    artist: s.artistName || "Unknown Artist",
    artists: s.artists,
    album: s.albumName || "Single",
    duration: s.duration || 0,
    audioUrl: s.audio,
    coverUrl: s.avatar || "",
    isLiked: true,
    genre: s.genreName,
    lyrics: s.lyrics,
  }));

  const handleUnlike = async (e: React.MouseEvent, songId: string) => {
    e.stopPropagation();
    setLibrary((prev) => ({
      ...prev,
      songs: prev.songs.filter((s) => s.id !== songId),
    }));
    await toggleSongLike(songId);
  };

  if (!isAuthenticated) {
    return (
      <div className="px-6 py-16 text-center space-y-4">
        <ListMusic className="h-12 w-12 text-[#b3b3b3] mx-auto" />
        <h1 className="text-2xl font-extrabold text-white">Your Library</h1>
        <p className="text-sm text-[#b3b3b3] max-w-md mx-auto">
          Sign in to view your saved playlists, followed artists, published
          albums, and liked tracks.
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
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          Your Library
        </h1>
        <Button variant="spotify" size="sm" asChild>
          <Link href="/user/playlists">
            <Plus className="h-4 w-4 mr-1.5" />
            Create Playlist
          </Link>
        </Button>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: "playlists", label: `Playlists (${library.playlists.length})` },
            { id: "artists", label: `Artists (${library.artists.length})` },
            { id: "albums", label: `Albums (${library.albums.length})` },
            { id: "songs", label: `Liked Songs (${library.songs.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors",
              activeTab === tab.id
                ? "bg-white text-black"
                : "bg-[#232323] text-white hover:bg-[#2a2a2a]"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-3.5 rounded-md bg-[#f15e6c]/15 border border-[#f15e6c]/40 text-sm text-[#f15e6c]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-[#b3b3b3] gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-[#1ed760]" />
          <span>Loading your library...</span>
        </div>
      ) : (
        <>
          {activeTab === "playlists" && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {/* Real Liked Songs Hero Tile */}
              <Link
                href="/user/liked"
                className="col-span-2 rounded-lg bg-gradient-to-br from-[#450af5] via-[#6d5ce7] to-[#8e8ee5] p-5 flex flex-col justify-between min-h-[220px] relative group overflow-hidden"
              >
                <p className="text-sm text-white/90 line-clamp-3">
                  {library.songs.length > 0 ? (
                    library.songs.slice(0, 4).map((s, idx) => (
                      <span key={s.id}>
                        {idx > 0 && " • "}
                        <span className="font-semibold">{s.artistName}</span>{" "}
                        <span className="opacity-80">{s.name}</span>
                      </span>
                    ))
                  ) : (
                    <span className="opacity-80">
                      Tracks you like across Sublime will appear here.
                    </span>
                  )}
                </p>
                <div>
                  <h2 className="text-2xl font-extrabold text-white">
                    Liked Songs
                  </h2>
                  <p className="text-sm text-white/85 mt-0.5">
                    {library.songs.length}{" "}
                    {library.songs.length === 1 ? "liked song" : "liked songs"}
                  </p>
                </div>
                <span className="spotify-play-fab absolute bottom-4 right-4 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0">
                  <Play className="h-5 w-5 fill-current ml-0.5" />
                </span>
              </Link>

              {library.playlists.map((p) => (
                <Link
                  key={p.id}
                  href={`/user/playlist/${p.id}`}
                  className="group spotify-media-card flex flex-col"
                >
                  <div className="relative aspect-square w-full mb-3 rounded-md overflow-hidden shadow-lg bg-[#282828] flex items-center justify-center">
                    {p.coverImage ? (
                      <img
                        src={p.coverImage}
                        alt={p.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#1db954]/80 to-[#0f3d21] flex items-center justify-center">
                        <Music className="h-12 w-12 text-white/85" />
                      </div>
                    )}
                    <span className="spotify-play-fab absolute bottom-2 right-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0">
                      <Play className="h-5 w-5 fill-current ml-0.5" />
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white truncate">
                    {p.name}
                  </h3>
                  <p className="text-xs text-[#b3b3b3] truncate mt-0.5">
                    {p.songCount} {p.songCount === 1 ? "song" : "songs"} •{" "}
                    {p.isPublic ? "Public" : "Private"}
                  </p>
                </Link>
              ))}
            </div>
          )}

          {activeTab === "artists" &&
            (library.artists.length === 0 ? (
              <div className="text-center py-16 bg-[#181818] border border-white/[0.06] rounded-xl space-y-2">
                <Mic2 className="h-10 w-10 text-[#b3b3b3] mx-auto" />
                <p className="text-white font-bold">No followed artists yet</p>
                <p className="text-xs text-[#b3b3b3]">
                  Follow your favorite artists on Sublime to see them here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                {library.artists.map((a) => (
                  <Link
                    key={a.id}
                    href={`/user/artist/${a.id}`}
                    className="group spotify-media-card flex flex-col"
                  >
                    <div className="relative aspect-square w-full mb-3">
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-[#1db954] to-[#064e3b] overflow-hidden flex items-center justify-center shadow-lg">
                        {a.avatar ? (
                          <img
                            src={a.avatar}
                            alt={a.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Mic2 className="h-10 w-10 text-white/85" />
                        )}
                      </div>
                    </div>
                    <h3 className="text-sm font-bold text-white truncate group-hover:underline">
                      {a.name}
                    </h3>
                    <p className="text-xs text-[#b3b3b3] mt-0.5">
                      Artist • {a.followers}{" "}
                      {a.followers === 1 ? "follower" : "followers"}
                    </p>
                  </Link>
                ))}
              </div>
            ))}

          {activeTab === "albums" &&
            (library.albums.length === 0 ? (
              <div className="text-center py-16 bg-[#181818] border border-white/[0.06] rounded-xl space-y-2">
                <Disc3 className="h-10 w-10 text-[#b3b3b3] mx-auto" />
                <p className="text-white font-bold">No published albums yet</p>
                <p className="text-xs text-[#b3b3b3]">
                  Published albums from Sublime artists will appear here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                {library.albums.map((alb) => (
                  <div
                    key={alb.id}
                    className="group spotify-media-card flex flex-col"
                  >
                    <Link
                      href={`/user/album/${alb.id}`}
                      className="relative aspect-square w-full mb-3 rounded-md overflow-hidden shadow-lg bg-[#282828] flex items-center justify-center"
                    >
                      {alb.coverImage ? (
                        <img
                          src={alb.coverImage}
                          alt={alb.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Disc3 className="h-12 w-12 text-[#b3b3b3]" />
                      )}
                      <span className="spotify-play-fab absolute bottom-2 right-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0">
                        <Play className="h-5 w-5 fill-current ml-0.5" />
                      </span>
                    </Link>
                    <Link
                      href={`/user/album/${alb.id}`}
                      className="text-sm font-bold text-white truncate hover:underline"
                    >
                      {alb.name}
                    </Link>
                    <div className="text-xs text-[#b3b3b3] truncate mt-0.5">
                      {alb.releaseDate ? `${alb.releaseDate.slice(0, 4)} • ` : ""}
                      <ArtistLinks
                        fallbackName={alb.artist}
                        fallbackId={alb.artistId}
                      />
                      {` • ${alb.totalTracks} ${alb.totalTracks === 1 ? "track" : "tracks"}`}
                    </div>
                  </div>
                ))}
              </div>
            ))}

          {activeTab === "songs" &&
            (playableSongs.length === 0 ? (
              <div className="text-center py-16 bg-[#181818] border border-white/[0.06] rounded-xl space-y-2">
                <Heart className="h-10 w-10 text-[#b3b3b3] mx-auto" />
                <p className="text-white font-bold">No liked songs yet</p>
                <p className="text-xs text-[#b3b3b3]">
                  Tap the heart icon while listening to save tracks to your
                  library.
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                {playableSongs.map((song, idx) => (
                  <div
                    key={song.id}
                    onClick={() => {
                      playSong(song, playableSongs);
                      openDrawer(song);
                    }}
                    className="group flex items-center gap-4 px-4 py-2 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <span className="w-6 text-center text-sm text-[#b3b3b3]">
                      {idx + 1}
                    </span>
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
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-white truncate">
                        {song.title}
                      </p>
                      <div className="text-xs text-[#b3b3b3] truncate">
                        <ArtistLinks
                          artists={song.artists}
                          fallbackName={song.artist}
                        />
                        {` • ${song.album}`}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleUnlike(e, song.id)}
                      className="text-[#1ed760] hover:scale-110 transition-transform"
                      title="Remove from Liked Songs"
                    >
                      <Heart className="h-4 w-4 fill-current" />
                    </button>
                    <span className="text-xs text-[#b3b3b3] tabular-nums">
                      {Math.floor((song.duration || 0) / 60)}:
                      {((song.duration || 0) % 60).toString().padStart(2, "0")}
                    </span>
                  </div>
                ))}
              </div>
            ))}
        </>
      )}
    </div>
  );
}
