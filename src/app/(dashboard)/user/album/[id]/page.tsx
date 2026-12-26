"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AXIOS_API, AlbumDetailPayload } from "@/api/api.service";
import { useMusicPlayer, Song } from "@/contexts/music-player-context";
import { useSongDrawer } from "@/contexts/song-drawer-context";
import { ArtistLinks } from "@/components/ui/artist-links";
import {
  ArrowLeft,
  Clock,
  Disc3,
  Heart,
  Loader2,
  Music,
  Pause,
  Play,
  Shuffle,
} from "lucide-react";
import { cn } from "@/lib/utils";

function formatDuration(sec: number) {
  const safe = Math.max(0, Math.floor(sec || 0));
  return `${Math.floor(safe / 60)}:${(safe % 60).toString().padStart(2, "0")}`;
}

export default function AlbumDetailPage() {
  const params = useParams();
  const router = useRouter();
  const albumId = typeof params?.id === "string" ? params.id : "";

  const {
    currentSong,
    isPlaying,
    isShuffled,
    playSong,
    toggleShuffle,
    isSongLiked,
    toggleSongLike,
  } = useMusicPlayer();
  const { openDrawer } = useSongDrawer();

  const [album, setAlbum] = useState<AlbumDetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!albumId) return;
    let active = true;
    setLoading(true);
    setError(null);
    AXIOS_API.ALBUM.getDetail(albumId)
      .then((res) => {
        if (!active) return;
        if (res.result?.status && res.data) {
          setAlbum(res.data);
        } else {
          setError(res.result?.responseMessage || "Album not found.");
        }
      })
      .catch(() => {
        if (active) setError("Could not load album details.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [albumId]);

  const playableSongs: Song[] = useMemo(() => {
    if (!album?.songs) return [];
    return album.songs.map((s) => ({
      id: s.id,
      title: s.name,
      artist: s.artistName || album.artist || "Unknown Artist",
      artists: s.artists,
      album: album.title || album.name || "Album",
      duration: s.duration || 0,
      audioUrl: s.audio,
      coverUrl: s.avatar || album.coverImage || "",
      genre: s.genreName,
      playCount: s.playCount,
      lyrics: s.lyrics,
    }));
  }, [album]);

  const isPlayingThisAlbum = useMemo(
    () =>
      isPlaying &&
      Boolean(currentSong) &&
      playableSongs.some((s) => s.id === currentSong?.id),
    [isPlaying, currentSong, playableSongs]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-28">
        <Loader2 className="h-8 w-8 animate-spin text-[#1ed760]" />
      </div>
    );
  }

  if (error || !album) {
    return (
      <div className="px-6 py-16 text-center space-y-4">
        <Disc3 className="h-12 w-12 text-[#b3b3b3] mx-auto" />
        <p className="text-lg font-bold text-white">
          {error || "Album not found"}
        </p>
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black text-sm font-bold hover:scale-105 transition-transform"
        >
          <ArrowLeft className="h-4 w-4" />
          Go back
        </button>
      </div>
    );
  }

  const albumTitle = album.title || album.name || "Untitled Album";

  return (
    <div className="min-h-full pb-12">
      {/* Album Hero Banner */}
      <div className="bg-gradient-to-b from-[#1f4d36] via-[#172c21] to-[#121212] px-6 pt-6 pb-8">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#d4d4d4] hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6">
          <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-lg overflow-hidden bg-[#282828] shadow-2xl shrink-0 flex items-center justify-center">
            {album.coverImage ? (
              <img
                src={album.coverImage}
                alt={albumTitle}
                className="w-full h-full object-cover"
              />
            ) : (
              <Disc3 className="h-20 w-20 text-[#b3b3b3]" />
            )}
          </div>

          <div className="min-w-0 space-y-2.5">
            <span className="text-xs font-extrabold uppercase tracking-wider text-white/90">
              Album
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white break-words">
              {albumTitle}
            </h1>
            {album.description && (
              <p className="text-sm text-[#d4d4d4] line-clamp-2 max-w-2xl">
                {album.description}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#d4d4d4] pt-1">
              <span className="font-bold text-white">
                <ArtistLinks
                  fallbackName={album.artist}
                  fallbackId={album.artistId}
                />
              </span>
              {album.releaseDate && (
                <>
                  <span className="text-white/40">•</span>
                  <span>{album.releaseDate.slice(0, 4)}</span>
                </>
              )}
              <span className="text-white/40">•</span>
              <span>
                {playableSongs.length}{" "}
                {playableSongs.length === 1 ? "song" : "songs"}
              </span>
              {album.duration && (
                <>
                  <span className="text-white/40">•</span>
                  <span className="text-[#b3b3b3]">{album.duration}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="px-6 py-5 flex items-center gap-4">
        <button
          type="button"
          disabled={playableSongs.length === 0}
          onClick={() => {
            if (playableSongs.length === 0) return;
            if (isPlayingThisAlbum && currentSong) {
              playSong(currentSong, playableSongs);
            } else {
              playSong(playableSongs[0], playableSongs);
              openDrawer(playableSongs[0]);
            }
          }}
          className="w-14 h-14 rounded-full bg-[#1ed760] hover:bg-[#3be477] hover:scale-105 active:scale-95 text-black flex items-center justify-center shadow-lg transition-transform disabled:opacity-40"
          aria-label="Play album"
        >
          {isPlayingThisAlbum ? (
            <Pause className="h-6 w-6 fill-current" />
          ) : (
            <Play className="h-6 w-6 fill-current ml-0.5" />
          )}
        </button>

        <button
          type="button"
          onClick={toggleShuffle}
          className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center transition-colors",
            isShuffled
              ? "text-[#1ed760] bg-[#1ed760]/10"
              : "text-[#b3b3b3] hover:text-white hover:bg-white/10"
          )}
          title={isShuffled ? "Shuffle on" : "Shuffle off"}
        >
          <Shuffle className="h-5 w-5" />
        </button>
      </div>

      {/* Tracklist */}
      <div className="px-6">
        {playableSongs.length === 0 ? (
          <div className="text-center py-16 bg-[#181818] border border-white/[0.06] rounded-xl space-y-2">
            <Music className="h-10 w-10 text-[#b3b3b3] mx-auto" />
            <p className="text-white font-bold">No published tracks in this album yet</p>
            <p className="text-xs text-[#b3b3b3]">
              Approved songs linked to this album will appear here.
            </p>
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-[28px_1fr_76px] md:grid-cols-[36px_1.8fr_100px_90px] items-center gap-3 md:gap-4 px-3 md:px-4 py-2 border-b border-white/10 text-xs font-medium text-[#b3b3b3] uppercase tracking-wider">
              <span className="text-center">#</span>
              <span>Title</span>
              <span className="hidden md:block text-right">Plays</span>
              <span className="flex justify-end">
                <Clock className="h-4 w-4" />
              </span>
            </div>

            <div className="mt-2 space-y-0.5">
              {album.songs.map((song, idx) => {
                const playable = playableSongs[idx];
                const isActive = currentSong?.id === song.id;
                const liked = isSongLiked(song.id);
                return (
                  <div
                    key={song.id}
                    onClick={() => {
                      playSong(playable, playableSongs);
                      openDrawer(playable);
                    }}
                    className="group grid grid-cols-[28px_1fr_76px] md:grid-cols-[36px_1.8fr_100px_90px] items-center gap-3 md:gap-4 px-3 md:px-4 py-2.5 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-center">
                      <span
                        className={cn(
                          "text-sm group-hover:hidden tabular-nums",
                          isActive
                            ? "text-[#1ed760] font-bold"
                            : "text-[#b3b3b3]"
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

                    <div className="min-w-0">
                      <p
                        className={cn(
                          "text-sm font-medium truncate",
                          isActive ? "text-[#1ed760]" : "text-white"
                        )}
                      >
                        {song.name}
                      </p>
                      <div className="text-xs text-[#b3b3b3] truncate">
                        <ArtistLinks
                          artists={song.artists}
                          fallbackName={song.artistName}
                          fallbackId={song.artistId}
                        />
                      </div>
                    </div>

                    <span className="hidden md:block text-xs text-[#b3b3b3] text-right tabular-nums">
                      {(song.playCount || 0).toLocaleString()}
                    </span>

                    <div className="flex items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSongLike(song.id);
                        }}
                        className={cn(
                          "transition-colors",
                          liked
                            ? "text-[#1ed760]"
                            : "text-[#b3b3b3] hover:text-white opacity-0 group-hover:opacity-100"
                        )}
                        title={liked ? "Unlike" : "Like"}
                      >
                        <Heart
                          className={cn("h-4 w-4", liked && "fill-current")}
                        />
                      </button>
                      <span className="text-xs text-[#b3b3b3] tabular-nums">
                        {formatDuration(song.duration)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {(album.label || album.copyright) && (
          <div className="mt-10 pt-6 border-t border-white/[0.06] text-xs text-[#8a8a8a] space-y-1">
            {album.releaseDate && <p>{album.releaseDate}</p>}
            {album.label && <p>{album.label}</p>}
            {album.copyright && <p>{album.copyright}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
