"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useSongDrawer } from "@/contexts/song-drawer-context";
import { useMusicPlayer } from "@/contexts/music-player-context";
import {
  Music,
  Album,
  Users,
  TrendingUp,
  Play,
  Upload,
  Disc3,
  BarChart3,
  ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function ArtistDashboard() {
  const { openDrawer } = useSongDrawer();
  const { setCurrentSong, setIsPlaying } = useMusicPlayer();

  const stats = [
    { title: "Monthly Listeners", value: "1.2M", change: "+15.4%", icon: Play },
    { title: "Followers", value: "12,543", change: "+234 this week", icon: Users },
    { title: "Published Songs", value: "24", change: "+3 this month", icon: Music },
    { title: "Albums", value: "3", change: "+1 this month", icon: Album },
  ];

  const recentSongs = [
    {
      id: "1",
      title: "Summer Vibes",
      album: "Summer Collection",
      plays: "45,234",
      status: "Published",
      artist: "You",
      duration: 225,
      coverUrl: "",
      isLiked: false,
      releaseDate: "2024-06-15",
      genre: "Pop",
      playCount: 45234,
      gradient: "from-[#1db954] to-[#064e3b]",
      lyrics:
        "Summer vibes are calling me\nTo the beach where I want to be\nWaves are crashing on the shore\nThis is what I'm living for",
    },
    {
      id: "2",
      title: "Midnight Dreams",
      album: "Night Songs",
      plays: "32,156",
      status: "Published",
      artist: "You",
      duration: 252,
      coverUrl: "",
      isLiked: true,
      releaseDate: "2024-05-20",
      genre: "Electronic",
      playCount: 32156,
      gradient: "from-[#6366f1] to-[#1e1b4b]",
    },
    {
      id: "3",
      title: "New Beginning",
      album: "Fresh Start",
      plays: "28,901",
      status: "Pending",
      artist: "You",
      duration: 208,
      coverUrl: "",
      isLiked: false,
      releaseDate: "2024-07-01",
      genre: "Indie",
      playCount: 28901,
      gradient: "from-[#f59e0b] to-[#78350f]",
    },
    {
      id: "4",
      title: "City Lights",
      album: "Urban Stories",
      plays: "67,432",
      status: "Published",
      artist: "You",
      duration: 235,
      coverUrl: "",
      isLiked: true,
      releaseDate: "2024-04-10",
      genre: "Hip-Hop",
      playCount: 67432,
      gradient: "from-[#ec4899] to-[#4c0519]",
    },
  ];

  const topAlbums = [
    { id: 1, name: "Summer Collection", songs: 8, plays: "234,567", gradient: "from-[#1db954] to-[#064e3b]" },
    { id: 2, name: "Night Songs", songs: 6, plays: "189,234", gradient: "from-[#4f46e5] to-[#1e1b4b]" },
    { id: 3, name: "Fresh Start", songs: 10, plays: "156,789", gradient: "from-[#d97706] to-[#451a03]" },
  ];

  return (
    <div className="min-h-full bg-gradient-to-b from-[#1e3a3a]/50 via-[#121212] to-[#121212] bg-[length:100%_280px] bg-no-repeat px-6 py-6 space-y-8">
      {/* Studio Header */}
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

      {/* KPI Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="bg-[#181818] hover:bg-[#202020] border border-white/[0.06] rounded-lg p-5 transition-colors"
          >
            <div className="flex items-center justify-between text-[#b3b3b3] mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider">
                {stat.title}
              </span>
              <stat.icon className="h-4 w-4 text-[#1ed760]" />
            </div>
            <div className="text-3xl font-extrabold text-white tracking-tight">
              {stat.value}
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[#1ed760]">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>{stat.change}</span>
            </div>
          </div>
        ))}
      </section>

      {/* Main Split: Top Tracks + Top Releases */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Recent Releases Track Table */}
        <section className="lg:col-span-3 bg-[#181818] border border-white/[0.06] rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Your tracks</h2>
            <Link
              href="/artist/songs"
              className="text-xs font-bold text-[#b3b3b3] hover:text-white hover:underline"
            >
              See all
            </Link>
          </div>

          <div className="space-y-1">
            {recentSongs.map((song, idx) => (
              <div
                key={song.id}
                onClick={() => {
                  setCurrentSong(song);
                  setIsPlaying(true);
                  openDrawer(song);
                }}
                className="group flex items-center gap-3.5 px-3 py-2.5 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
              >
                <span className="w-5 text-center text-xs text-[#b3b3b3]">
                  {idx + 1}
                </span>
                <div
                  className={cn(
                    "w-10 h-10 rounded-[4px] bg-gradient-to-br shrink-0 flex items-center justify-center",
                    song.gradient
                  )}
                >
                  <Music className="h-4 w-4 text-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-white truncate">
                    {song.title}
                  </p>
                  <p className="text-xs text-[#b3b3b3] truncate">{song.album}</p>
                </div>
                <span className="text-xs text-[#b3b3b3] tabular-nums hidden sm:block">
                  {song.plays} plays
                </span>
                <span
                  className={cn(
                    "text-[11px] font-bold px-2.5 py-0.5 rounded-full",
                    song.status === "Published"
                      ? "bg-[#1ed760]/15 text-[#1ed760]"
                      : "bg-amber-500/15 text-amber-400"
                  )}
                >
                  {song.status}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Top Albums */}
        <section className="lg:col-span-2 bg-[#181818] border border-white/[0.06] rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Top releases</h2>
            <Link
              href="/artist/albums"
              className="text-xs font-bold text-[#b3b3b3] hover:text-white hover:underline"
            >
              Manage
            </Link>
          </div>

          <div className="space-y-2">
            {topAlbums.map((alb) => (
              <Link
                key={alb.id}
                href="/artist/albums"
                className="flex items-center gap-3.5 p-2.5 rounded-md hover:bg-white/10 transition-colors"
              >
                <div
                  className={cn(
                    "w-12 h-12 rounded-[4px] bg-gradient-to-br shrink-0 flex items-center justify-center shadow",
                    alb.gradient
                  )}
                >
                  <Disc3 className="h-5 w-5 text-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-white truncate">
                    {alb.name}
                  </p>
                  <p className="text-xs text-[#b3b3b3]">{alb.songs} tracks</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-white tabular-nums">
                    {alb.plays}
                  </p>
                  <p className="text-[11px] text-[#b3b3b3]">streams</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* Quick Studio Shortcuts */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 pb-4">
        {[
          { title: "Upload Music", desc: "Publish a new single", href: "/artist/upload", icon: Upload },
          { title: "My Songs", desc: "Edit metadata & lyrics", href: "/artist/songs", icon: Music },
          { title: "My Albums", desc: "Organize discography", href: "/artist/albums", icon: Album },
          { title: "Analytics", desc: "Audience & stream trends", href: "/artist/analytics", icon: BarChart3 },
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
