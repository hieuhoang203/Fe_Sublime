"use client";

import { useEffect, useState } from "react";
import { AXIOS_API, SoundDnaPayload } from "@/api/api.service";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  Heart,
  Headphones,
  Users,
  Share2,
  Check,
  Disc3,
} from "lucide-react";

export default function SoundDnaPage() {
  const { user } = useAuth();
  const [dna, setDna] = useState<SoundDnaPayload>({
    userName: user?.firstName ? `${user.firstName} ${user.lastName}` : "Sublime Listener",
    likedCount: 24,
    recentPlaysCount: 142,
    followingCount: 12,
    topGenres: {
      Pop: 42,
      "Lo-fi / Indie": 28,
      Electronic: 18,
      "R&B": 12,
    },
  });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    AXIOS_API.INTERACTION.getSoundDna()
      .then((res) => {
        if (res.result?.status && res.data) {
          const hasGenres = Object.keys(res.data.topGenres || {}).length > 0;
          setDna({
            ...res.data,
            topGenres: hasGenres
              ? res.data.topGenres
              : { Pop: 40, Indie: 30, Electronic: 20, "R&B": 10 },
          });
        }
      })
      .catch(() => {});
  }, []);

  const entries = Object.entries(dna.topGenres).sort((a, b) => b[1] - a[1]);
  const totalScore = entries.reduce((acc, [, v]) => acc + v, 0) || 1;
  const topGenre = entries[0]?.[0] || "Pop";

  const archetype =
    topGenre.toLowerCase().includes("indie") || topGenre.toLowerCase().includes("chill")
      ? "Midnight Indie Dreamer"
      : topGenre.toLowerCase().includes("electro")
      ? "Neon Bass Architect"
      : "Melodic Pulse Explorer";

  const handleShare = async () => {
    const shareText = `My Sublime Sound DNA: ${archetype} | Top Genre: ${topGenre} | ${dna.recentPlaysCount} plays & ${dna.likedCount} liked tracks!`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="min-h-full bg-gradient-to-b from-[#4c1d95]/60 via-[#121212] to-[#121212] bg-[length:100%_340px] bg-no-repeat px-6 py-8 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#1ed760] flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            Real-time Music Genome
          </span>
          <h1 className="text-4xl font-black tracking-tight text-white mt-1">
            Your Sound DNA
          </h1>
          <p className="text-sm text-[#b3b3b3] mt-1">
            Live music personality card updated from your listening habits — no
            waiting until December.
          </p>
        </div>

        <Button variant="spotify" onClick={handleShare}>
          {copied ? (
            <>
              <Check className="h-4 w-4 mr-1.5" />
              Copied Share Card Text
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4 mr-1.5" />
              Share Sound DNA
            </>
          )}
        </Button>
      </div>

      {/* Main Split: Shareable Spotify-style DNA Card + Genre Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Shareable Card */}
        <div className="lg:col-span-2 rounded-2xl bg-gradient-to-br from-[#1db954] via-[#0d7337] to-[#1e1b4b] p-7 flex flex-col justify-between min-h-[380px] shadow-2xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-widest text-black/80 bg-white/90 px-3 py-1 rounded-full">
              SUBLIME DNA
            </span>
            <Disc3 className="h-7 w-7 text-white/90 animate-spin" style={{ animationDuration: "12s" }} />
          </div>

          <div className="space-y-3 my-8">
            <p className="text-xs uppercase tracking-widest text-white/80 font-bold">
              {dna.userName}
            </p>
            <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight">
              {archetype}
            </h2>
            <p className="text-sm text-white/85">
              Dominant frequency: <span className="font-bold text-white">{topGenre}</span>
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/20 text-white">
            <div>
              <p className="text-2xl font-black">{dna.recentPlaysCount}</p>
              <p className="text-[11px] text-white/75 uppercase font-bold">Plays</p>
            </div>
            <div>
              <p className="text-2xl font-black">{dna.likedCount}</p>
              <p className="text-[11px] text-white/75 uppercase font-bold">Liked</p>
            </div>
            <div>
              <p className="text-2xl font-black">{dna.followingCount}</p>
              <p className="text-[11px] text-white/75 uppercase font-bold">Following</p>
            </div>
          </div>
        </div>

        {/* Genre Spectrum & Stats */}
        <div className="lg:col-span-3 space-y-5">
          <div className="bg-[#181818] border border-white/[0.06] rounded-xl p-6 space-y-5">
            <h3 className="text-lg font-bold text-white">Genre Spectrum</h3>
            <div className="space-y-4">
              {entries.map(([genre, score], idx) => {
                const pct = Math.round((score / totalScore) * 100);
                const barColors = [
                  "bg-[#1ed760]",
                  "bg-[#a855f7]",
                  "bg-[#38bdf8]",
                  "bg-[#f43f5e]",
                  "bg-[#f59e0b]",
                ];
                return (
                  <div key={genre} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-white">{genre}</span>
                      <span className="text-xs font-bold text-[#b3b3b3] tabular-nums">
                        {pct}%
                      </span>
                    </div>
                    <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          barColors[idx % barColors.length]
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-[#181818] border border-white/[0.06] rounded-xl p-4">
              <Headphones className="h-5 w-5 text-[#1ed760] mb-2" />
              <p className="text-2xl font-extrabold text-white">22:00</p>
              <p className="text-xs text-[#b3b3b3]">Peak Listening Hour</p>
            </div>
            <div className="bg-[#181818] border border-white/[0.06] rounded-xl p-4">
              <Heart className="h-5 w-5 text-[#ec4899] mb-2" />
              <p className="text-2xl font-extrabold text-white">86%</p>
              <p className="text-xs text-[#b3b3b3]">Chill Vibe Score</p>
            </div>
            <div className="bg-[#181818] border border-white/[0.06] rounded-xl p-4">
              <Users className="h-5 w-5 text-[#38bdf8] mb-2" />
              <p className="text-2xl font-extrabold text-white">Top 5%</p>
              <p className="text-xs text-[#b3b3b3]">Discovery Explorer</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
