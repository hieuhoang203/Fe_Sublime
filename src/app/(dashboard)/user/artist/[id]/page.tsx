"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { AXIOS_API, ArtistDetailPayload } from "@/api/api.service";
import { useAuth } from "@/contexts/auth-context";
import { useMusicPlayer, Song } from "@/contexts/music-player-context";
import { useSongDrawer } from "@/contexts/song-drawer-context";
import { ArtistLinks } from "@/components/ui/artist-links";
import { Button } from "@/components/ui/button";
import {
  Play,
  Pause,
  Heart,
  Music,
  Mic2,
  Disc3,
  MapPin,
  BadgeCheck,
  Loader2,
  Clock,
  Users,
  ArrowLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function ArtistDetailPage() {
  const params = useParams();
  const router = useRouter();
  const artistId = params.id as string;

  const { user, isAuthenticated } = useAuth();
  const {
    currentSong,
    isPlaying,
    playSong,
    isSongLiked,
    toggleSongLike,
  } = useMusicPlayer();
  const { openDrawer } = useSongDrawer();

  const [artist, setArtist] = useState<ArtistDetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [togglingFollow, setTogglingFollow] = useState(false);

  const loadArtist = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await AXIOS_API.ARTIST.getDetail(artistId);
      if (res.result?.status && res.data) {
        setArtist(res.data);
      } else {
        setError(res.result?.responseMessage || "Artist not found.");
      }
    } catch {
      setError("Cannot reach backend server to load artist profile.");
    } finally {
      setLoading(false);
    }
  }, [artistId]);

  useEffect(() => {
    loadArtist();
  }, [loadArtist]);

  const handleToggleFollow = async () => {
    if (!artist || !isAuthenticated) {
      router.push("/login");
      return;
    }
    setTogglingFollow(true);
    try {
      const res = await AXIOS_API.INTERACTION.toggleFollow(artist.id);
      if (res.result?.status && res.data) {
        setArtist((prev) =>
          prev
            ? {
                ...prev,
                isFollowing: res.data!.following,
                followerCount: res.data!.followerCount,
              }
            : prev
        );
      }
    } finally {
      setTogglingFollow(false);
    }
  };

  const formatDuration = (sec: number) =>
    `${Math.floor((sec || 0) / 60)}:${((sec || 0) % 60)
      .toString()
      .padStart(2, "0")}`;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-[#b3b3b3] gap-2">
        <Loader2 className="h-5 w-5 animate-spin text-[#1ed760]" />
        <span>Loading artist profile...</span>
      </div>
    );
  }

  if (error || !artist) {
    return (
      <div className="px-6 py-20 text-center space-y-4">
        <Mic2 className="h-12 w-12 text-[#b3b3b3] mx-auto" />
        <h1 className="text-xl font-bold text-white">
          {error || "Artist not found"}
        </h1>
        <Button variant="spotifySecondary" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-1.5" />
          Go Back
        </Button>
      </div>
    );
  }

  const playableSongs: Song[] = artist.songs.map((s) => ({
    id: s.id,
    title: s.name,
    artist: s.artistName,
    artists: s.artists,
    album: s.albumName || "Single",
    duration: s.duration || 0,
    audioUrl: s.audio,
    coverUrl: s.avatar || "",
    genre: s.genreName,
    lyrics: s.lyrics,
    releaseDate: s.releaseDate,
    isLiked: isSongLiked(s.id),
  }));

  const isPlayingThisArtist =
    isPlaying && playableSongs.some((s) => s.id === currentSong?.id);

  return (
    <div className="min-h-full bg-[#121212]">
      {/* Spotify-style Artist Hero Banner */}
      <div className="bg-gradient-to-b from-[#1e4631]/80 via-[#17281f] to-[#121212] px-6 pt-8 pb-7">
        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6">
          <div className="w-40 h-40 sm:w-52 sm:h-52 rounded-full bg-gradient-to-br from-[#1db954] to-[#064e3b] overflow-hidden flex items-center justify-center shadow-[0_12px_40px_rgba(0,0,0,0.6)] shrink-0 ring-4 ring-white/10">
            {artist.avatar ? (
              <img
                src={artist.avatar}
                alt={artist.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <Mic2 className="h-20 w-20 text-white/85" />
            )}
          </div>

          <div className="space-y-2.5 min-w-0 flex-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
              <BadgeCheck className="h-4 w-4 text-sky-400 fill-sky-400/20" />
              <span>Verified Artist</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white truncate">
              {artist.name}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/85 pt-1">
              <span className="font-semibold">
                {artist.followerCount.toLocaleString()}{" "}
                {artist.followerCount === 1 ? "follower" : "followers"}
              </span>
              <span className="text-white/40">•</span>
              <span>{artist.totalPlays.toLocaleString()} streams</span>
              <span className="text-white/40">•</span>
              <span>
                {artist.totalSongs}{" "}
                {artist.totalSongs === 1 ? "track" : "tracks"}
              </span>
              {artist.location && (
                <>
                  <span className="text-white/40">•</span>
                  <span className="inline-flex items-center gap-1 text-[#b3b3b3]">
                    <MapPin className="h-3.5 w-3.5" />
                    {artist.location}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action Controls Bar */}
      <div className="px-6 py-5 flex flex-wrap items-center gap-4">
        <button
          type="button"
          disabled={playableSongs.length === 0}
          onClick={() => {
            if (playableSongs[0]) {
              playSong(playableSongs[0], playableSongs);
              openDrawer(playableSongs[0]);
            }
          }}
          className="w-14 h-14 rounded-full bg-[#1ed760] hover:bg-[#3be477] hover:scale-105 active:scale-95 text-black flex items-center justify-center shadow-lg transition-transform disabled:opacity-40"
          aria-label="Play artist tracks"
        >
          {isPlayingThisArtist ? (
            <Pause className="h-6 w-6 fill-current" />
          ) : (
            <Play className="h-6 w-6 fill-current ml-0.5" />
          )}
        </button>

        {user?.id !== artist.id && (
          <button
            type="button"
            disabled={togglingFollow}
            onClick={handleToggleFollow}
            className={cn(
              "h-9 px-5 rounded-full text-xs font-extrabold uppercase tracking-wider border transition-all",
              artist.isFollowing
                ? "border-[#1ed760] text-[#1ed760] bg-[#1ed760]/10 hover:bg-[#1ed760]/20"
                : "border-white/30 text-white hover:border-white hover:scale-105"
            )}
          >
            {artist.isFollowing ? "Following" : "Follow"}
          </button>
        )}
      </div>

      <div className="px-6 pb-10 space-y-10">
        {/* Popular & Released Tracks */}
        <section className="space-y-3">
          <h2 className="text-2xl font-extrabold tracking-tight text-white">
            Releases ({artist.totalSongs})
          </h2>

          {playableSongs.length === 0 ? (
            <div className="text-center py-14 bg-[#181818] border border-white/[0.06] rounded-xl space-y-2">
              <Music className="h-10 w-10 text-[#b3b3b3] mx-auto" />
              <p className="text-white font-bold">No published tracks yet</p>
              <p className="text-xs text-[#b3b3b3]">
                Tracks released by {artist.name} will appear here.
              </p>
            </div>
          ) : (
            <div>
              <div className="grid grid-cols-[28px_1fr_76px] md:grid-cols-[32px_1.6fr_1fr_90px_84px] items-center gap-3 md:gap-4 px-3 md:px-4 py-2 border-b border-white/10 text-xs font-medium text-[#b3b3b3] uppercase tracking-wider">
                <span className="text-center">#</span>
                <span>Title</span>
                <span className="hidden md:block">Album / Genre</span>
                <span className="hidden md:block text-right">Plays</span>
                <span className="flex justify-end">
                  <Clock className="h-4 w-4" />
                </span>
              </div>

              <div className="mt-2 space-y-0.5">
                {artist.songs.map((song, idx) => {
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
                      className="group grid grid-cols-[28px_1fr_76px] md:grid-cols-[32px_1.6fr_1fr_90px_84px] items-center gap-3 md:gap-4 px-3 md:px-4 py-2 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-center">
                        <span
                          className={cn(
                            "text-sm group-hover:hidden",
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

                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-[4px] bg-[#282828] overflow-hidden shrink-0 flex items-center justify-center">
                          {song.avatar ? (
                            <img
                              src={song.avatar}
                              alt={song.name}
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
                      </div>

                      <span className="hidden md:block text-sm text-[#b3b3b3] truncate">
                        {song.genreName
                          ? `${song.albumName || "Single"} • ${song.genreName}`
                          : song.albumName || "Single"}
                      </span>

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
        </section>

        {/* Published Albums */}
        {artist.albums.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-2xl font-extrabold tracking-tight text-white">
              Albums ({artist.totalAlbums})
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {artist.albums.map((alb) => (
                <Link
                  key={alb.id}
                  href={`/user/album/${alb.id}`}
                  className="group spotify-media-card flex flex-col"
                >
                  <div className="relative aspect-square w-full mb-3 rounded-md overflow-hidden bg-[#282828] flex items-center justify-center shadow-lg">
                    {alb.coverImage ? (
                      <img
                        src={alb.coverImage}
                        alt={alb.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Disc3 className="h-12 w-12 text-[#b3b3b3]" />
                    )}
                    <span className="spotify-play-fab absolute bottom-2 right-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0">
                      <Play className="h-5 w-5 fill-current ml-0.5" />
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white truncate group-hover:underline">
                    {alb.title}
                  </h3>
                  <p className="text-xs text-[#b3b3b3] mt-0.5 truncate">
                    {alb.releaseDate ? `${alb.releaseDate.slice(0, 4)} • ` : ""}
                    {alb.totalTracks}{" "}
                    {alb.totalTracks === 1 ? "track" : "tracks"}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Collaborators */}
        {artist.collaborators.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-2xl font-extrabold tracking-tight text-white flex items-center gap-2">
              <Users className="h-5 w-5 text-[#1ed760]" />
              Collaborators
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {artist.collaborators.map((collab) => (
                <Link
                  key={collab.id}
                  href={`/user/artist/${collab.id}`}
                  className="group spotify-media-card flex flex-col"
                >
                  <div className="aspect-square w-full mb-3 rounded-full overflow-hidden bg-gradient-to-br from-[#1db954] to-[#064e3b] flex items-center justify-center shadow-lg">
                    {collab.avatar ? (
                      <img
                        src={collab.avatar}
                        alt={collab.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Mic2 className="h-10 w-10 text-white/85" />
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-white truncate group-hover:underline">
                    {collab.name}
                  </h3>
                  <p className="text-xs text-[#b3b3b3] mt-0.5">
                    Artist • {collab.followers}{" "}
                    {collab.followers === 1 ? "follower" : "followers"}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* About Bio */}
        {artist.bio && (
          <section className="space-y-3">
            <h2 className="text-2xl font-extrabold tracking-tight text-white">
              About
            </h2>
            <div className="bg-[#181818] border border-white/[0.06] rounded-xl p-6 max-w-3xl">
              <p className="text-sm text-[#d4d4d4] leading-relaxed whitespace-pre-line">
                {artist.bio}
              </p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
