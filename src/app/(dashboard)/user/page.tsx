"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSongDrawer } from "@/contexts/song-drawer-context";
import { useMusicPlayer, Song } from "@/contexts/music-player-context";
import { AXIOS_API, GenreItem, SongItem } from "@/api/api.service";
import { ArtistLinks } from "@/components/ui/artist-links";
import {
  Play,
  Pause,
  Heart,
  Clock,
  Music,
  Sparkles,
  Loader2,
  Radio,
  Disc3,
} from "lucide-react";
import { cn } from "@/lib/utils";

const quickShortcuts = [
  {
    id: "liked",
    title: "Liked Songs",
    href: "/user/liked",
    gradient: "from-[#450af5] via-[#6d5ce7] to-[#c4efd9]",
    icon: Heart,
    fill: true,
  },
  {
    id: "jam",
    title: "Live Jam Room",
    href: "/user/jam",
    gradient: "from-[#1db954] to-[#0f3d21]",
    icon: Radio,
  },
  {
    id: "dna",
    title: "Your Sound DNA",
    href: "/user/sound-dna",
    gradient: "from-[#c026d3] to-[#4c1d95]",
    icon: Sparkles,
  },
];

function mapApiSong(item: SongItem): Song {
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
    releaseDate: item.releaseDate,
  };
}

export default function UserDashboard() {
  const { openDrawer } = useSongDrawer();
  const { currentSong, isPlaying, playSong, isSongLiked, toggleSongLike } =
    useMusicPlayer();
  const [tracks, setTracks] = useState<Song[]>([]);
  const [genres, setGenres] = useState<GenreItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGenre, setSelectedGenre] = useState<string>("ALL");

  // Mood Prompt DJ state
  const [moodPrompt, setMoodPrompt] = useState("");
  const [moodLoading, setMoodLoading] = useState(false);
  const [moodTitle, setMoodTitle] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [songsRes, genresRes] = await Promise.all([
        AXIOS_API.SONG.getPublicApproved(),
        AXIOS_API.GENRE.getAll(),
      ]);
      if (songsRes.result?.status && songsRes.data) {
        setTracks(songsRes.data.map(mapApiSong));
      }
      if (genresRes.result?.status && genresRes.data) {
        setGenres(genresRes.data);
      }
    } catch {
      // Keep empty real state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleMoodGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!moodPrompt.trim()) return;
    setMoodLoading(true);
    try {
      const res = await AXIOS_API.INTERACTION.moodPlaylist(moodPrompt.trim());
      if (res.result?.status && res.data) {
        setMoodTitle(res.data.title);
        const mapped = res.data.tracks.map(mapApiSong);
        setTracks(mapped);
        if (mapped.length > 0) {
          playSong(mapped[0], mapped);
          openDrawer(mapped[0]);
        }
      }
    } finally {
      setMoodLoading(false);
    }
  };

  const visibleTracks =
    selectedGenre === "ALL"
      ? tracks
      : tracks.filter(
          (t) => (t.genre || "").toLowerCase() === selectedGenre.toLowerCase()
        );

  const formatDuration = (sec: number) =>
    `${Math.floor((sec || 0) / 60)}:${((sec || 0) % 60)
      .toString()
      .padStart(2, "0")}`;

  return (
    <div className="min-h-full bg-gradient-to-b from-[#1e4631]/60 via-[#121212] to-[#121212] bg-[length:100%_340px] bg-no-repeat px-6 py-5 space-y-8">
      {/* Top Genre Filter Pills + Mood Prompt DJ */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setSelectedGenre("ALL")}
            className={cn(
              "px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors",
              selectedGenre === "ALL"
                ? "bg-white text-black"
                : "bg-white/10 text-white hover:bg-white/20"
            )}
          >
            All
          </button>
          {genres.slice(0, 6).map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedGenre(g.name)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors",
                selectedGenre === g.name
                  ? "bg-white text-black"
                  : "bg-white/10 text-white hover:bg-white/20"
              )}
            >
              {g.name}
            </button>
          ))}
        </div>

        {/* Instant Mood Prompt DJ */}
        <form
          onSubmit={handleMoodGenerate}
          className="flex items-center bg-[#181818]/90 border border-white/10 focus-within:border-[#1ed760] rounded-full h-10 pl-3.5 pr-1.5 gap-2 w-full sm:w-auto sm:min-w-[340px] transition-colors"
        >
          <Sparkles className="h-4 w-4 text-[#1ed760] shrink-0" />
          <input
            type="text"
            value={moodPrompt}
            onChange={(e) => setMoodPrompt(e.target.value)}
            placeholder="Describe your mood... (e.g. chill, pop)"
            className="flex-1 bg-transparent text-xs text-white placeholder:text-[#b3b3b3] focus:outline-none"
          />
          <button
            type="submit"
            disabled={moodLoading}
            className="px-3.5 py-1.5 rounded-full bg-[#1ed760] hover:bg-[#3be477] text-black text-xs font-bold transition-colors shrink-0"
          >
            {moodLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              "Mix"
            )}
          </button>
        </form>
      </div>

      {/* Quick Shortcuts */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {quickShortcuts.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="group flex items-center bg-white/[0.08] hover:bg-white/[0.18] rounded-[4px] overflow-hidden h-14 transition-colors duration-200 relative pr-3"
          >
            <div
              className={cn(
                "w-14 h-14 bg-gradient-to-br shrink-0 flex items-center justify-center shadow-md",
                item.gradient
              )}
            >
              <item.icon
                className={cn(
                  "h-6 w-6 text-white",
                  item.fill && "fill-white"
                )}
              />
            </div>
            <span className="font-bold text-sm text-white px-3.5 truncate flex-1">
              {item.title}
            </span>
          </Link>
        ))}
      </section>

      {/* Real Genres Shelf */}
      {genres.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-end justify-between">
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Browse Genres
            </h2>
            <Link
              href="/user/search"
              className="text-xs font-bold text-[#b3b3b3] hover:underline"
            >
              Show all
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {genres.slice(0, 5).map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setSelectedGenre(g.name)}
                className="group spotify-media-card flex flex-col text-left"
              >
                <div
                  className="relative aspect-square w-full mb-3 rounded-md overflow-hidden shadow-lg flex items-center justify-center"
                  style={{ backgroundColor: g.color || "#1db954" }}
                >
                  <Disc3 className="h-12 w-12 text-white/85" />
                </div>
                <h3 className="text-sm font-bold text-white truncate">
                  {g.name}
                </h3>
                <p className="text-xs text-[#b3b3b3] mt-0.5">
                  {g.songCount || 0} tracks
                </p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Real Approved Tracks */}
      <section className="space-y-3 pb-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              {moodTitle ||
                (selectedGenre === "ALL"
                  ? "Latest Releases on Sublime"
                  : `${selectedGenre} Tracks`)}
            </h2>
            {moodTitle && (
              <button
                type="button"
                onClick={() => {
                  setMoodTitle(null);
                  setMoodPrompt("");
                  loadData();
                }}
                className="text-xs text-[#1ed760] hover:underline mt-0.5"
              >
                Reset mood filter
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-[#b3b3b3] gap-2">
            <Loader2 className="h-5 w-5 animate-spin text-[#1ed760]" />
            <span>Loading tracks from Sublime...</span>
          </div>
        ) : visibleTracks.length === 0 ? (
          <div className="text-center py-16 bg-[#181818] border border-white/[0.06] rounded-xl space-y-2">
            <Music className="h-10 w-10 text-[#b3b3b3] mx-auto" />
            <p className="text-white font-bold">No published tracks yet</p>
            <p className="text-xs text-[#b3b3b3] max-w-md mx-auto">
              Once an Artist uploads a track and Admin approves it, it will
              appear here immediately for streaming.
            </p>
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-[28px_1fr_56px] md:grid-cols-[32px_1fr_1fr_64px] items-center gap-3 md:gap-4 px-3 md:px-4 py-2 border-b border-white/10 text-xs font-medium text-[#b3b3b3] uppercase tracking-wider">
              <span className="text-center">#</span>
              <span>Title</span>
              <span className="hidden md:block">Album / Genre</span>
              <span className="flex justify-end">
                <Clock className="h-4 w-4" />
              </span>
            </div>

            <div className="mt-2 space-y-0.5">
              {visibleTracks.map((song, idx) => {
                const isActive = currentSong?.id === song.id;
                return (
                  <div
                    key={song.id}
                    onClick={() => {
                      playSong(song, visibleTracks);
                      openDrawer(song);
                    }}
                    className="group grid grid-cols-[28px_1fr_56px] md:grid-cols-[32px_1fr_1fr_64px] items-center gap-3 md:gap-4 px-3 md:px-4 py-2 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-center w-8">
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
                            artists={song.artists}
                            fallbackName={song.artist}
                          />
                        </div>
                      </div>
                    </div>

                    <span className="hidden md:block text-sm text-[#b3b3b3] group-hover:text-white truncate">
                      {song.genre
                        ? `${song.album} • ${song.genre}`
                        : song.album}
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
                          isSongLiked(song.id)
                            ? "text-[#1ed760]"
                            : "text-[#b3b3b3] hover:text-white opacity-0 group-hover:opacity-100"
                        )}
                        title={isSongLiked(song.id) ? "Unlike" : "Like"}
                      >
                        <Heart
                          className={cn(
                            "h-4 w-4",
                            isSongLiked(song.id) && "fill-current"
                          )}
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
    </div>
  );
}
