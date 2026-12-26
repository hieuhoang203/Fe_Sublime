"use client";

import { useEffect, useState } from "react";
import { AXIOS_API, ArtistAnalyticsPayload } from "@/api/api.service";
import { useMusicPlayer } from "@/contexts/music-player-context";
import { useSongDrawer } from "@/contexts/song-drawer-context";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  Users,
  Play,
  Heart,
  Download,
  Music,
  Loader2,
  Disc3,
  Clock,
} from "lucide-react";

export default function ArtistAnalytics() {
  const { playSong } = useMusicPlayer();
  const { openDrawer } = useSongDrawer();
  const [data, setData] = useState<ArtistAnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    AXIOS_API.ARTIST.getAnalytics()
      .then((res) => {
        if (res.result?.status && res.data) {
          setData(res.data);
        } else {
          setError(res.result?.responseMessage || "Failed to load analytics.");
        }
      })
      .catch(() => setError("Cannot reach backend server to load analytics."))
      .finally(() => setLoading(false));
  }, []);

  const handleExport = () => {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sublime-artist-analytics-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatDuration = (sec: number) =>
    `${Math.floor((sec || 0) / 60)}:${((sec || 0) % 60)
      .toString()
      .padStart(2, "0")}`;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-[#b3b3b3] gap-2">
        <Loader2 className="h-5 w-5 animate-spin text-[#1ed760]" />
        <span>Loading real-time artist analytics...</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="px-6 py-16 text-center text-sm text-[#f15e6c]">
        {error || "Could not load analytics."}
      </div>
    );
  }

  const maxMonthlyPlays = Math.max(
    1,
    ...data.monthlyData.map((m) => m.plays)
  );
  const genreEntries = Object.entries(data.genreBreakdown || {}).sort(
    (a, b) => b[1] - a[1]
  );
  const totalGenreTracks =
    genreEntries.reduce((sum, [, count]) => sum + count, 0) || 1;

  const stats = [
    {
      title: "Total Plays",
      value: data.totalPlays.toLocaleString(),
      sub: "Recorded streams across your catalog",
      icon: Play,
      color: "text-[#1ed760]",
    },
    {
      title: "Followers",
      value: data.followers.toLocaleString(),
      sub: "Listeners following your profile",
      icon: Users,
      color: "text-sky-400",
    },
    {
      title: "Total Likes",
      value: data.totalLikes.toLocaleString(),
      sub: "Saves on your tracks",
      icon: Heart,
      color: "text-pink-400",
    },
    {
      title: "Catalog Size",
      value: `${data.totalSongs}`,
      sub: `${data.publishedSongs} published • ${data.totalAlbums} albums`,
      icon: Disc3,
      color: "text-purple-400",
    },
  ];

  return (
    <div className="px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#1ed760]">
            Sublime for Artists
          </span>
          <h1 className="text-3xl font-black tracking-tight text-white mt-0.5">
            Analytics
          </h1>
          <p className="text-sm text-[#b3b3b3] mt-1">
            Live performance metrics calculated from your real streams, likes,
            and followers.
          </p>
        </div>
        <Button variant="spotify" size="sm" onClick={handleExport}>
          <Download className="h-4 w-4 mr-1.5" />
          Export JSON
        </Button>
      </div>

      {/* Live KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="bg-[#181818] border border-white/[0.06] rounded-xl p-5 space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3]">
                {stat.title}
              </span>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
            <div className="text-3xl font-black text-white tracking-tight">
              {stat.value}
            </div>
            <p className="text-xs text-[#8a8a8a]">{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Monthly Plays + Listening Hours */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#181818] border border-white/[0.06] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">
                Plays Over Last 6 Months
              </h2>
              <p className="text-xs text-[#b3b3b3]">
                Real monthly stream counts
              </p>
            </div>
            <BarChart3 className="h-5 w-5 text-[#1ed760]" />
          </div>

          <div className="space-y-3 pt-2">
            {data.monthlyData.map((m) => {
              const pct = Math.round((m.plays / maxMonthlyPlays) * 100);
              return (
                <div key={m.yearMonth} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">{m.month}</span>
                    <span className="text-[#b3b3b3] tabular-nums">
                      {m.plays.toLocaleString()} plays
                    </span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1ed760] rounded-full transition-all duration-500"
                      style={{ width: `${m.plays > 0 ? Math.max(pct, 4) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-[#181818] border border-white/[0.06] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">
                Listening Hours Distribution
              </h2>
              <p className="text-xs text-[#b3b3b3]">
                When listeners stream your tracks
              </p>
            </div>
            <Clock className="h-5 w-5 text-[#1ed760]" />
          </div>

          <div className="space-y-4 pt-2">
            {data.listeningHours.map((slot, idx) => {
              const colors = [
                "bg-[#1ed760]",
                "bg-sky-400",
                "bg-purple-400",
                "bg-amber-400",
              ];
              return (
                <div key={slot.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-white">{slot.label}</span>
                    <span className="text-[#b3b3b3] tabular-nums">
                      {slot.plays} plays ({slot.percentage}%)
                    </span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${colors[idx % colors.length]}`}
                      style={{ width: `${slot.percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top Performing Songs + Genre Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#181818] border border-white/[0.06] rounded-xl p-5 space-y-4">
          <div>
            <h2 className="text-base font-bold text-white">
              Top Performing Tracks
            </h2>
            <p className="text-xs text-[#b3b3b3]">
              Ranked by real stream count and likes
            </p>
          </div>

          {data.topSongs.length === 0 ? (
            <div className="text-center py-12 text-[#b3b3b3] space-y-2">
              <Music className="h-8 w-8 mx-auto opacity-60" />
              <p className="text-sm font-semibold text-white">No tracks yet</p>
              <p className="text-xs">
                Upload tracks to start seeing performance metrics here.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {data.topSongs.map((song, idx) => {
                const topPlayableList = data.topSongs.map((s) => ({
                  id: s.id,
                  title: s.title,
                  artist: "You",
                  album: "Catalog",
                  duration: s.duration || 0,
                  audioUrl: s.audioUrl,
                  coverUrl: s.avatar || "",
                }));
                const playable = topPlayableList[idx];
                return (
                <div
                  key={song.id}
                  onClick={() => {
                    playSong(playable, topPlayableList);
                    openDrawer(playable);
                  }}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-bold text-[#1ed760] w-6 text-center shrink-0">
                      #{idx + 1}
                    </span>
                    <div className="w-10 h-10 rounded bg-[#282828] overflow-hidden shrink-0 flex items-center justify-center">
                      {song.avatar ? (
                        <img
                          src={song.avatar}
                          alt={song.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Music className="h-4 w-4 text-[#b3b3b3]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {song.title}
                      </p>
                      <p className="text-xs text-[#b3b3b3]">
                        {formatDuration(song.duration)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-5 shrink-0 text-right">
                    <div>
                      <p className="text-sm font-bold text-white tabular-nums">
                        {song.plays.toLocaleString()}
                      </p>
                      <p className="text-[11px] text-[#8a8a8a]">plays</p>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white tabular-nums">
                        {song.likes.toLocaleString()}
                      </p>
                      <p className="text-[11px] text-[#8a8a8a]">likes</p>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-[#181818] border border-white/[0.06] rounded-xl p-5 space-y-4">
          <div>
            <h2 className="text-base font-bold text-white">Catalog Genres</h2>
            <p className="text-xs text-[#b3b3b3]">
              Distribution of your uploaded tracks
            </p>
          </div>

          {genreEntries.length === 0 ? (
            <p className="text-xs text-[#b3b3b3] py-8 text-center">
              Assign genres to your tracks to see your genre mix.
            </p>
          ) : (
            <div className="space-y-3.5">
              {genreEntries.map(([genre, count]) => {
                const pct = Math.round((count / totalGenreTracks) * 100);
                return (
                  <div key={genre} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">{genre}</span>
                      <span className="text-[#b3b3b3] tabular-nums">
                        {count} {count === 1 ? "track" : "tracks"} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#1ed760] rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
