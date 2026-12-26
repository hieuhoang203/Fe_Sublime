"use client";

import { Suspense, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useSongDrawer } from "@/contexts/song-drawer-context";
import { useMusicPlayer, Song } from "@/contexts/music-player-context";
import { useAuth } from "@/contexts/auth-context";
import {
  AXIOS_API,
  GenreItem,
  SearchAllPayload,
  SongItem,
} from "@/api/api.service";
import { ArtistLinks } from "@/components/ui/artist-links";
import {
  Search,
  Play,
  Music,
  Mic2,
  Disc3,
  ListMusic,
  X,
  Loader2,
  Heart,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

function mapSong(item: SongItem): Song {
  return {
    id: item.id,
    title: item.name,
    artist: item.artistName || "Unknown Artist",
    artists: item.artists,
    album: item.albumName || "Single",
    duration: item.duration || 0,
    audioUrl: item.audio,
    coverUrl: item.avatar || "",
    genre: item.genreName,
    lyrics: item.lyrics,
  };
}

function UserSearchInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { openDrawer } = useSongDrawer();
  const { playSong, isSongLiked, toggleSongLike } = useMusicPlayer();

  const urlQuery = searchParams.get("q") || "";
  const [searchQuery, setSearchQuery] = useState(urlQuery);
  const [genres, setGenres] = useState<GenreItem[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [results, setResults] = useState<SearchAllPayload | null>(null);
  const [loading, setLoading] = useState(false);

  // Sync local input when user searches from the top Header bar
  useEffect(() => {
    setSearchQuery(urlQuery);
  }, [urlQuery]);

  // Load real browse genres + real recent searches
  useEffect(() => {
    AXIOS_API.GENRE.getAll()
      .then((res) => {
        if (res.result?.status && res.data) {
          setGenres(res.data);
        }
      })
      .catch(() => {});

    if (isAuthenticated) {
      AXIOS_API.INTERACTION.getRecentSearches()
        .then((res) => {
          if (res.result?.status && res.data) {
            setRecentSearches(res.data);
          }
        })
        .catch(() => {});
    }
  }, [isAuthenticated]);

  const executeSearch = useCallback(
    async (q: string, saveHistory: boolean) => {
      const trimmed = q.trim();
      if (!trimmed) {
        setResults(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const res = await AXIOS_API.INTERACTION.search(trimmed, saveHistory);
        if (res.result?.status && res.data) {
          setResults(res.data);
          if (saveHistory && isAuthenticated) {
            setRecentSearches((prev) =>
              [trimmed, ...prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase())].slice(0, 8)
            );
          }
        }
      } finally {
        setLoading(false);
      }
    },
    [isAuthenticated]
  );

  // Debounced search whenever query changes
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setResults(null);
      return;
    }

    const timer = setTimeout(() => {
      executeSearch(trimmed, true);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, executeSearch]);

  const handleApplyQuery = (value: string) => {
    setSearchQuery(value);
    const qs = value.trim() ? `?q=${encodeURIComponent(value.trim())}` : "";
    router.replace(`/user/search${qs}`);
  };

  const handleClearRecent = async () => {
    setRecentSearches([]);
    await AXIOS_API.INTERACTION.clearRecentSearches().catch(() => {});
  };

  const songs = (results?.songs || []).map(mapSong);
  const artists = results?.artists || [];
  const albums = results?.albums || [];
  const playlists = results?.playlists || [];
  const hasAnyResults =
    songs.length > 0 ||
    artists.length > 0 ||
    albums.length > 0 ||
    playlists.length > 0;

  return (
    <div className="px-6 py-6 space-y-6">
      {/* Search Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleApplyQuery(searchQuery);
        }}
        className="max-w-lg relative flex items-center bg-[#242424] hover:bg-[#2a2a2a] focus-within:ring-2 focus-within:ring-white rounded-full h-12 px-4 transition-all"
      >
        <Search className="h-5 w-5 text-[#b3b3b3] shrink-0 mr-3" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search songs, artists, albums, playlists, or genres..."
          className="w-full bg-transparent text-sm text-white placeholder:text-[#b3b3b3] focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => handleApplyQuery("")}
            className="text-[#b3b3b3] hover:text-white ml-2"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </form>

      {/* Browse View when query is empty */}
      {!searchQuery.trim() ? (
        <div className="space-y-8">
          {/* Real Recent Searches */}
          {recentSearches.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#1ed760]" />
                  Recent Searches
                </h2>
                <button
                  type="button"
                  onClick={handleClearRecent}
                  className="text-xs font-semibold text-[#b3b3b3] hover:text-white"
                >
                  Clear all
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => handleApplyQuery(term)}
                    className="px-3.5 py-1.5 rounded-full bg-[#242424] hover:bg-[#303030] text-xs font-semibold text-white transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Browse All Real Genres */}
          <section className="space-y-4">
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Browse all genres
            </h1>
            {genres.length === 0 ? (
              <div className="text-center py-16 bg-[#181818] border border-white/[0.06] rounded-xl text-[#b3b3b3]">
                <Disc3 className="h-10 w-10 mx-auto mb-3 opacity-60" />
                <p className="text-white font-bold">No genres created yet</p>
                <p className="text-xs mt-1">
                  Genres added by Admin in Admin Studio will appear here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {genres.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleApplyQuery(cat.name)}
                    style={{ backgroundColor: cat.color || "#1db954" }}
                    className="relative aspect-[16/10] rounded-lg overflow-hidden p-4 text-left transition-transform duration-150 hover:brightness-110"
                  >
                    <span className="text-xl font-extrabold text-white tracking-tight block relative z-10">
                      {cat.name}
                    </span>
                    <span className="text-xs font-semibold text-white/80 block relative z-10 mt-1">
                      {cat.songCount || 0}{" "}
                      {cat.songCount === 1 ? "track" : "tracks"}
                    </span>
                    <div className="absolute -bottom-2 -right-3 w-24 h-24 rounded-md bg-black/25 rotate-[25deg] shadow-xl flex items-center justify-center">
                      <Disc3 className="h-10 w-10 text-white/80" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : loading ? (
        <div className="flex items-center justify-center py-16 text-[#b3b3b3] gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-[#1ed760]" />
          <span>Searching Sublime...</span>
        </div>
      ) : !hasAnyResults ? (
        <div className="text-center py-16 text-[#b3b3b3]">
          <p className="text-lg font-bold text-white">
            No results found for &ldquo;{searchQuery}&rdquo;
          </p>
          <p className="text-sm mt-1">
            Try another song title, artist stage name, album, playlist, or genre.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Matching Songs */}
          {songs.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-white">
                Songs ({songs.length})
              </h2>
              <div className="space-y-1">
                {songs.map((song) => {
                  const liked = isSongLiked(song.id);
                  return (
                    <div
                      key={song.id}
                      onClick={() => {
                        playSong(song, songs);
                        openDrawer(song);
                      }}
                      className="group flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
                    >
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
                          {song.genre ? ` • ${song.genre}` : ""}
                        </div>
                      </div>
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
                        {Math.floor((song.duration || 0) / 60)}:
                        {((song.duration || 0) % 60)
                          .toString()
                          .padStart(2, "0")}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Matching Artists */}
          {artists.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-white">
                Artists ({artists.length})
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {artists.map((artist) => (
                  <Link
                    key={artist.id}
                    href={`/user/artist/${artist.id}`}
                    className="group spotify-media-card flex flex-col"
                  >
                    <div className="relative aspect-square w-full mb-3">
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-[#1db954] to-[#064e3b] overflow-hidden flex items-center justify-center shadow-lg">
                        {artist.avatar ? (
                          <img
                            src={artist.avatar}
                            alt={artist.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Mic2 className="h-10 w-10 text-white/85" />
                        )}
                      </div>
                      <span className="spotify-play-fab absolute bottom-2 right-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0">
                        <Play className="h-5 w-5 fill-current ml-0.5" />
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white truncate group-hover:underline">
                      {artist.name}
                    </h3>
                    <p className="text-xs text-[#b3b3b3]">
                      Artist • {artist.followers}{" "}
                      {artist.followers === 1 ? "follower" : "followers"}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Matching Albums */}
          {albums.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-white">
                Albums ({albums.length})
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {albums.map((alb) => (
                  <div key={alb.id} className="group spotify-media-card flex flex-col">
                    <Link
                      href={`/user/album/${alb.id}`}
                      className="relative aspect-square w-full mb-3 rounded-md overflow-hidden bg-[#282828] flex items-center justify-center shadow-lg"
                    >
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
                    </Link>
                    <Link
                      href={`/user/album/${alb.id}`}
                      className="text-sm font-bold text-white truncate hover:underline"
                    >
                      {alb.title}
                    </Link>
                    <div className="text-xs text-[#b3b3b3] truncate mt-0.5">
                      <ArtistLinks
                        fallbackName={alb.artist}
                        fallbackId={alb.artistId}
                      />
                      {` • ${alb.totalTracks} ${alb.totalTracks === 1 ? "track" : "tracks"}`}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Matching Public Playlists */}
          {playlists.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-white">
                Playlists ({playlists.length})
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {playlists.map((pl) => (
                  <Link
                    key={pl.id}
                    href={`/user/playlist/${pl.id}`}
                    className="group spotify-media-card flex flex-col"
                  >
                    <div className="aspect-square w-full mb-3 rounded-md overflow-hidden bg-[#282828] flex items-center justify-center shadow-lg">
                      {pl.coverImage ? (
                        <img
                          src={pl.coverImage}
                          alt={pl.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ListMusic className="h-12 w-12 text-[#1ed760]" />
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-white truncate group-hover:underline">
                      {pl.name}
                    </h3>
                    <p className="text-xs text-[#b3b3b3] truncate mt-0.5">
                      By {pl.owner} • {pl.songCount}{" "}
                      {pl.songCount === 1 ? "song" : "songs"}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

export default function UserSearch() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-20 text-[#b3b3b3] gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-[#1ed760]" />
          <span>Loading search...</span>
        </div>
      }
    >
      <UserSearchInner />
    </Suspense>
  );
}
