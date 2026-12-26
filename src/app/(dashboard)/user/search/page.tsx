"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSongDrawer } from "@/contexts/song-drawer-context";
import { useMusicPlayer, Song } from "@/contexts/music-player-context";
import { AXIOS_API, GenreItem, SongItem } from "@/api/api.service";
import { ArtistLinks } from "@/components/ui/artist-links";
import { Search, Play, Music, Mic2, Disc3, X, Loader2 } from "lucide-react";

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

export default function UserSearch() {
  const [searchQuery, setSearchQuery] = useState("");
  const [genres, setGenres] = useState<GenreItem[]>([]);
  const [songs, setSongs] = useState<Song[]>([]);
  const [artists, setArtists] = useState<
    { id: string; name: string; avatar?: string; followers: number }[]
  >([]);
  const [loading, setLoading] = useState(false);

  const { openDrawer } = useSongDrawer();
  const { playSong } = useMusicPlayer();

  useEffect(() => {
    AXIOS_API.GENRE.getAll()
      .then((res) => {
        if (res.result?.status && res.data) {
          setGenres(res.data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSongs([]);
      setArtists([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await AXIOS_API.INTERACTION.search(searchQuery.trim());
        if (res.result?.status && res.data) {
          setSongs((res.data.songs || []).map(mapSong));
          setArtists(res.data.artists || []);
        }
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  return (
    <div className="px-6 py-6 space-y-6">
      {/* Search Bar */}
      <div className="max-w-lg relative flex items-center bg-[#242424] hover:bg-[#2a2a2a] focus-within:ring-2 focus-within:ring-white rounded-full h-12 px-4 transition-all">
        <Search className="h-5 w-5 text-[#b3b3b3] shrink-0 mr-3" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search songs, artists, or genres..."
          className="w-full bg-transparent text-sm text-white placeholder:text-[#b3b3b3] focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="text-[#b3b3b3] hover:text-white ml-2"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Browse All Real Genres */}
      {!searchQuery.trim() ? (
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
                  onClick={() => setSearchQuery(cat.name)}
                  style={{ backgroundColor: cat.color || "#1db954" }}
                  className="relative aspect-[16/10] rounded-lg overflow-hidden p-4 text-left transition-transform duration-150 hover:brightness-110"
                >
                  <span className="text-xl font-extrabold text-white tracking-tight block relative z-10">
                    {cat.name}
                  </span>
                  <div className="absolute -bottom-2 -right-3 w-24 h-24 rounded-md bg-black/25 rotate-[25deg] shadow-xl flex items-center justify-center">
                    <Disc3 className="h-10 w-10 text-white/80" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      ) : loading ? (
        <div className="flex items-center justify-center py-16 text-[#b3b3b3] gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-[#1ed760]" />
          <span>Searching Sublime...</span>
        </div>
      ) : songs.length === 0 && artists.length === 0 ? (
        <div className="text-center py-16 text-[#b3b3b3]">
          <p className="text-lg font-bold text-white">
            No results found for &ldquo;{searchQuery}&rdquo;
          </p>
          <p className="text-sm mt-1">
            Try another song title, artist stage name, or genre.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {songs.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-white">Songs</h2>
              <div className="space-y-1">
                {songs.map((song) => (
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
                    <span className="text-xs text-[#b3b3b3] tabular-nums">
                      {Math.floor((song.duration || 0) / 60)}:
                      {((song.duration || 0) % 60).toString().padStart(2, "0")}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {artists.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-white">Artists</h2>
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
                      Artist • {artist.followers} followers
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
