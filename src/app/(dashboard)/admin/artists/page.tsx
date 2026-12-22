"use client";

import { useState, useEffect, useCallback } from "react";
import { AXIOS_API, AuthUser } from "@/api/api.service";
import { Button } from "@/components/ui/button";
import {
  Search,
  Mic2,
  Check,
  X,
  Loader2,
  Music,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdminArtists() {
  const [artists, setArtists] = useState<AuthUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PENDING" | "ACTIVE" | "INACTIVE">("ALL");

  const fetchArtists = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await AXIOS_API.ADMIN_USER.getAll({ role: "ARTIST" });
      if (res.result?.status && res.data) {
        setArtists(res.data);
      } else {
        setError(res.result?.responseMessage || "Failed to load artists.");
      }
    } catch {
      setError("Cannot reach backend server to load artists.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchArtists();
  }, [fetchArtists]);

  const handleUpdateStatus = async (artist: AuthUser, status: 1 | 2) => {
    setError(null);
    const res = await AXIOS_API.ADMIN_USER.updateStatus(artist.id, status);
    if (res.result?.status && res.data) {
      setArtists((prev) => prev.map((a) => (a.id === artist.id ? res.data! : a)));
    } else {
      setError(res.result?.responseMessage || "Failed to update artist status.");
    }
  };

  const filtered = artists.filter((a) => {
    const label = `${a.stageName || ""} ${a.firstName} ${a.lastName} ${a.email}`.toLowerCase();
    const matchesSearch = label.includes(search.toLowerCase());
    if (statusFilter === "PENDING") return matchesSearch && a.status === 0;
    if (statusFilter === "ACTIVE") return matchesSearch && a.status === 1;
    if (statusFilter === "INACTIVE") return matchesSearch && a.status === 2;
    return matchesSearch;
  });

  const pendingCount = artists.filter((a) => a.status === 0).length;

  return (
    <div className="px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#1ed760]">
            Admin Studio
          </span>
          <h1 className="text-3xl font-black tracking-tight text-white mt-0.5">
            Artists & Approvals ({artists.length})
          </h1>
          {pendingCount > 0 && (
            <p className="text-sm text-amber-400 mt-1 font-medium">
              {pendingCount} artist application(s) waiting for approval
            </p>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(["ALL", "PENDING", "ACTIVE", "INACTIVE"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors",
                statusFilter === tab
                  ? "bg-white text-black"
                  : "bg-[#232323] text-white hover:bg-[#2a2a2a]"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative flex items-center bg-[#242424] rounded-full h-10 px-4 w-72">
          <Search className="h-4 w-4 text-[#b3b3b3] mr-2.5 shrink-0" />
          <input
            type="text"
            placeholder="Search stage name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-sm text-white placeholder:text-[#b3b3b3] focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-md bg-[#f15e6c]/15 border border-[#f15e6c]/40 text-sm text-[#f15e6c]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-[#b3b3b3] gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-[#1ed760]" />
          <span>Loading artists...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-[#181818] border border-white/[0.06] rounded-lg">
          <Mic2 className="h-10 w-10 text-[#b3b3b3] mx-auto mb-3" />
          <p className="text-white font-bold">No artists found</p>
          <p className="text-sm text-[#b3b3b3] mt-1">
            New artists who sign up will appear here for approval.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((artist) => (
            <div
              key={artist.id}
              className="bg-[#181818] border border-white/[0.06] rounded-lg p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#1db954] to-[#064e3b] flex items-center justify-center shrink-0">
                    <Mic2 className="h-5 w-5 text-white" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-white truncate">
                      {artist.stageName || `${artist.firstName} ${artist.lastName}`}
                    </h3>
                    <p className="text-xs text-[#b3b3b3] truncate">
                      {artist.firstName} {artist.lastName} • {artist.email}
                    </p>
                  </div>
                </div>

                <span
                  className={cn(
                    "text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0",
                    artist.status === 1
                      ? "bg-[#1ed760]/15 text-[#1ed760]"
                      : artist.status === 0
                      ? "bg-amber-500/15 text-amber-400"
                      : "bg-[#f15e6c]/15 text-[#f15e6c]"
                  )}
                >
                  {artist.status === 1
                    ? "Approved"
                    : artist.status === 0
                    ? "Pending"
                    : "Suspended"}
                </span>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
                <span className="text-xs text-[#b3b3b3] flex items-center gap-1.5">
                  <Music className="h-3.5 w-3.5 text-[#1ed760]" />
                  {artist.totalSongs || 0} songs
                </span>

                <div className="flex items-center gap-2">
                  {artist.status !== 1 && (
                    <Button
                      size="sm"
                      variant="spotify"
                      onClick={() => handleUpdateStatus(artist, 1)}
                    >
                      <Check className="h-3.5 w-3.5 mr-1" />
                      Approve
                    </Button>
                  )}
                  {artist.status !== 2 && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleUpdateStatus(artist, 2)}
                      className="text-[#f15e6c] border-[#f15e6c]/40 hover:border-[#f15e6c]"
                    >
                      <X className="h-3.5 w-3.5 mr-1" />
                      Suspend
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
