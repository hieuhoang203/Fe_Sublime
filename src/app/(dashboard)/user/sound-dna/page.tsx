"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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
  Clock,
  Loader2,
} from "lucide-react";

export default function SoundDnaPage() {
  const { isAuthenticated } = useAuth();
  const [dna, setDna] = useState<SoundDnaPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setDna(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    AXIOS_API.INTERACTION.getSoundDna()
      .then((res) => {
        if (res.result?.status && res.data) {
          setDna(res.data);
        } else {
          setError(res.result?.responseMessage || "Failed to load Sound DNA.");
        }
      })
      .catch(() => setError("Cannot reach backend server to load Sound DNA."))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="px-6 py-20 text-center space-y-4">
        <Sparkles className="h-12 w-12 text-[#1ed760] mx-auto" />
        <h1 className="text-3xl font-black text-white">Your Sound DNA</h1>
        <p className="text-sm text-[#b3b3b3] max-w-md mx-auto">
          Sign in and stream tracks on Sublime to generate your live music
          genome from your real listening activity.
        </p>
        <Button variant="spotify" asChild>
          <Link href="/login">Log in</Link>
        </Button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-[#b3b3b3] gap-2">
        <Loader2 className="h-5 w-5 animate-spin text-[#1ed760]" />
        <span>Calculating your Sound DNA...</span>
      </div>
    );
  }

  if (error || !dna) {
    return (
      <div className="px-6 py-16 text-center space-y-3">
        <p className="text-sm text-[#f15e6c]">
          {error || "Could not load Sound DNA."}
        </p>
      </div>
    );
  }

  const entries = Object.entries(dna.topGenres || {}).sort(
    (a, b) => b[1] - a[1]
  );
  const totalScore = entries.reduce((acc, [, v]) => acc + v, 0);
  const topGenre = entries[0]?.[0] || null;

  const archetype = !topGenre
    ? "New Listener"
    : topGenre.toLowerCase().includes("indie") ||
      topGenre.toLowerCase().includes("chill") ||
      topGenre.toLowerCase().includes("lo-fi")
    ? "Midnight Indie Dreamer"
    : topGenre.toLowerCase().includes("electro") ||
      topGenre.toLowerCase().includes("edm")
    ? "Neon Bass Architect"
    : topGenre.toLowerCase().includes("hip") ||
      topGenre.toLowerCase().includes("rap")
    ? "Rhythm Flow Curator"
    : "Melodic Pulse Explorer";

  const handleShare = async () => {
    const shareText = `My Sublime Sound DNA: ${archetype} | ${
      topGenre ? `Top Genre: ${topGenre} | ` : ""
    }${dna.recentPlaysCount} plays & ${dna.likedCount} liked tracks!`;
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
            Computed live from your real plays, likes, and followed artists.
          </p>
        </div>

        <Button variant="spotify" onClick={handleShare}>
          {copied ? (
            <>
              <Check className="h-4 w-4 mr-1.5" />
              Copied Share Text
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4 mr-1.5" />
              Share Sound DNA
            </>
          )}
        </Button>
      </div>

      {/* Main Split: Shareable DNA Card + Real Genre Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 rounded-2xl bg-gradient-to-br from-[#1db954] via-[#0d7337] to-[#1e1b4b] p-7 flex flex-col justify-between min-h-[380px] shadow-2xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-widest text-black/80 bg-white/90 px-3 py-1 rounded-full">
              SUBLIME DNA
            </span>
            <Disc3
              className="h-7 w-7 text-white/90 animate-spin"
              style={{ animationDuration: "12s" }}
            />
          </div>

          <div className="space-y-3 my-8">
            <p className="text-xs uppercase tracking-widest text-white/80 font-bold">
              {dna.userName}
            </p>
            <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight">
              {archetype}
            </h2>
            <p className="text-sm text-white/85">
              {topGenre ? (
                <>
                  Dominant frequency:{" "}
                  <span className="font-bold text-white">{topGenre}</span>
                </>
              ) : (
                "Play and like tracks to discover your top genre."
              )}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/20 text-white">
            <div>
              <p className="text-2xl font-black">{dna.recentPlaysCount}</p>
              <p className="text-[11px] text-white/75 uppercase font-bold">
                Plays
              </p>
            </div>
            <div>
              <p className="text-2xl font-black">{dna.likedCount}</p>
              <p className="text-[11px] text-white/75 uppercase font-bold">
                Liked
              </p>
            </div>
            <div>
              <p className="text-2xl font-black">{dna.followingCount}</p>
              <p className="text-[11px] text-white/75 uppercase font-bold">
                Following
              </p>
            </div>
          </div>
        </div>

        {/* Real Genre Spectrum & Stats */}
        <div className="lg:col-span-3 space-y-5">
          <div className="bg-[#181818] border border-white/[0.06] rounded-xl p-6 space-y-5">
            <h3 className="text-lg font-bold text-white">Genre Spectrum</h3>
            {entries.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <Disc3 className="h-9 w-9 text-[#727272] mx-auto" />
                <p className="text-sm font-semibold text-white">
                  No genre activity yet
                </p>
                <p className="text-xs text-[#b3b3b3]">
                  Start streaming or liking songs on Sublime to build your genre
                  spectrum.
                </p>
                <Button variant="spotifySecondary" size="sm" asChild>
                  <Link href="/">Explore Music</Link>
                </Button>
              </div>
            ) : (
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
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#181818] border border-white/[0.06] rounded-xl p-4">
              <Headphones className="h-5 w-5 text-[#1ed760] mb-2" />
              <p className="text-2xl font-extrabold text-white">
                {dna.peakListeningHour || "—"}
              </p>
              <p className="text-xs text-[#b3b3b3]">Peak Listening Hour</p>
            </div>
            <div className="bg-[#181818] border border-white/[0.06] rounded-xl p-4">
              <Clock className="h-5 w-5 text-[#ec4899] mb-2" />
              <p className="text-2xl font-extrabold text-white">
                {dna.totalListeningMinutes ?? 0}m
              </p>
              <p className="text-xs text-[#b3b3b3]">Total Listening Time</p>
            </div>
            <div className="bg-[#181818] border border-white/[0.06] rounded-xl p-4">
              <Users className="h-5 w-5 text-[#38bdf8] mb-2" />
              <p className="text-2xl font-extrabold text-white">
                {entries.length}
              </p>
              <p className="text-xs text-[#b3b3b3]">Genres Explored</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
