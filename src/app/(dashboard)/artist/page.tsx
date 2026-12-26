"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useSongDrawer } from "@/contexts/song-drawer-context";
import { useMusicPlayer } from "@/contexts/music-player-context";
import { AXIOS_API, SongItem } from "@/api/api.service";
import {
  Music,
  Upload,
  CheckCircle2,
  Clock,
  XCircle,
  ArrowUpRight,
  Loader2,
  BarChart3,
  Album,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function ArtistDashboard() {
  const { openDrawer } = useSongDrawer();
  const { playSong } = useMusicPlayer();
  const [songs, setSongs] = useState<SongItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AXIOS_API.SONG.getMySongs()
      .then((res) => {
        if (res.result?.status && res.data) {
          setSongs(res.data);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const publishedCount = songs.filter((s) => s.status === 1).length;
  const pendingCount = songs.filter((s) => s.status === 0).length;
  const rejectedCount = songs.filter((s) => s.status === 2).length;

  const stats = [
    { title: "Total Tracks", value: String(songs.length), icon: Music },
    { title: "Published", value: String(publishedCount), icon: CheckCircle2 },
    { title: "Pending Review", value: String(pendingCount), icon: Clock },
    { title: "Rejected", value: String(rejectedCount), icon: XCircle },
  ];

  return (
    <div className="min-h-full bg-gradient-to-b from-[#1e3a3a]/50 via-[#121212] to-[#121212] bg-[length:100%_280px] bg-no-repeat px-6 py-6 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#1ed760]">
            Sublime for Artists
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white mt-1">
            Artist Overview
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="spotifySecondary" size="sm" asChild>
            <Link href="/artist/songs">Manage Catalog</Link>
          </Button>
          <Button variant="spotify" size="sm" asChild>
            <Link href="/artist/upload">
              <Upload className="h-4 w-4 mr-1.5" />
              Upload Track
            </Link>
          </Button>
        </div>
      </div>

      {/* Live KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="bg-[#181818] border border-white/[0.06] rounded-lg p-5"
          >
            <div className="flex items-center justify-between text-[#b3b3b3] mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider">
                {stat.title}
              </span>
              <stat.icon className="h-4 w-4 text-[#1ed760]" />
            </div>
            <div className="text-3xl font-extrabold text-white tracking-tight">
              {loading ? "—" : stat.value}
            </div>
          </div>
        ))}
      </section>

      {/* Real Uploaded Tracks */}
      <section className="bg-[#181818] border border-white/[0.06] rounded-lg p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Your uploaded tracks</h2>
          <Link
            href="/artist/songs"
            className="text-xs font-bold text-[#b3b3b3] hover:text-white hover:underline"
          >
            See all
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-10 text-[#b3b3b3] gap-2">
            <Loader2 className="h-5 w-5 animate-spin text-[#1ed760]" />
            <span>Loading your catalog...</span>
          </div>
        ) : songs.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <Music className="h-10 w-10 text-[#b3b3b3] mx-auto" />
            <p className="text-white font-bold">No tracks uploaded yet</p>
            <p className="text-xs text-[#b3b3b3]">
              Upload your first MP3 track and cover art to get started.
            </p>
            <Button variant="spotify" size="sm" asChild>
              <Link href="/artist/upload">
                <Upload className="h-4 w-4 mr-1.5" />
                Upload First Track
              </Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-1">
            {songs.slice(0, 6).map((song, idx) => {
              const recentPlayableList = songs.slice(0, 6).map((s) => ({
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
              }));
              const playable = recentPlayableList[idx];
              return (
              <div
                key={song.id}
                onClick={() => {
                  playSong(playable, recentPlayableList);
                  openDrawer(playable);
                }}
                className="flex items-center gap-3.5 px-3 py-2.5 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
              >
                <span className="w-5 text-center text-xs text-[#b3b3b3]">
                  {idx + 1}
                </span>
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
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-white truncate">
                    {song.name}
                  </p>
                  <p className="text-xs text-[#b3b3b3] truncate">
                    {song.genreName || "Single"}
                  </p>
                </div>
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
              );
            })}
          </div>
        )}
      </section>

      {/* Quick Shortcuts */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 pb-4">
        {[
          { title: "Upload Music", desc: "Publish a new single", href: "/artist/upload", icon: Upload },
          { title: "My Songs", desc: "Manage uploaded tracks", href: "/artist/songs", icon: Music },
          { title: "My Albums", desc: "Organize discography", href: "/artist/albums", icon: Album },
          { title: "Analytics", desc: "Audience & trends", href: "/artist/analytics", icon: BarChart3 },
        ].map((item) => (
          <Link
            key={item.title}
            href={item.href}
            className="group bg-[#181818] hover:bg-[#242424] border border-white/[0.06] rounded-lg p-4 transition-colors flex flex-col justify-between gap-3"
          >
            <div className="flex items-center justify-between">
              <item.icon className="h-5 w-5 text-[#1ed760]" />
              <ArrowUpRight className="h-4 w-4 text-[#b3b3b3] group-hover:text-white transition-colors" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">{item.title}</p>
              <p className="text-xs text-[#b3b3b3] mt-0.5">{item.desc}</p>
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
