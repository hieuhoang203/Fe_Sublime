"use client";

import { useState, useEffect, useCallback } from "react";
import { AXIOS_API, AuthUser } from "@/api/api.service";
import { Button } from "@/components/ui/button";
import { Pagination, usePagination } from "@/components/ui/pagination";
import { AccountDetailDrawer } from "@/components/admin/account-detail-drawer";
import {
  Search,
  Mic2,
  Check,
  X,
  Loader2,
  Music,
  Users,
  ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdminArtists() {
  const [artists, setArtists] = useState<AuthUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [searchReady, setSearchReady] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PENDING" | "ACTIVE" | "INACTIVE">("ALL");
  const [selectedArtist, setSelectedArtist] = useState<AuthUser | null>(null);
  const [brokenAvatars, setBrokenAvatars] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (typeof window !== "undefined") {
      const q = new URLSearchParams(window.location.search).get("q") || "";
      if (q) setSearch(q);
      const onGlobalSearch = (ev: Event) => {
        setSearch(String((ev as CustomEvent).detail || ""));
      };
      window.addEventListener("sublime:search", onGlobalSearch);
      setSearchReady(true);
      return () => window.removeEventListener("sublime:search", onGlobalSearch);
    }
    setSearchReady(true);
  }, []);

  const fetchArtists = useCallback(async (q?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await AXIOS_API.ADMIN_USER.getAll({ role: "ARTIST", q });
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
    if (!searchReady) return;
    const timer = setTimeout(() => {
      fetchArtists(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchArtists, search, searchReady]);

  const handleUpdateStatus = async (artist: AuthUser, status: 1 | 2) => {
    setError(null);
    const res = await AXIOS_API.ADMIN_USER.updateStatus(artist.id, status);
    if (res.result?.status && res.data) {
      setArtists((prev) => prev.map((a) => (a.id === artist.id ? res.data! : a)));
      if (selectedArtist?.id === artist.id) {
        setSelectedArtist(res.data);
      }
    } else {
      setError(res.result?.responseMessage || "Failed to update artist status.");
    }
  };

  const filtered = artists.filter((a) => {
    if (statusFilter === "PENDING") return a.status === 0;
    if (statusFilter === "ACTIVE") return a.status === 1;
    if (statusFilter === "INACTIVE") return a.status === 2;
    return true;
  });

  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedArtists,
    setCurrentPage,
    setPageSize,
    resetPage,
  } = usePagination(filtered, 9);

  useEffect(() => {
    resetPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, search]);

  const tabCounts = {
    ALL: artists.length,
    PENDING: artists.filter((a) => a.status === 0).length,
    ACTIVE: artists.filter((a) => a.status === 1).length,
    INACTIVE: artists.filter((a) => a.status === 2).length,
  };

  const pendingCount = tabCounts.PENDING;

  return (
    <div className="px-4 sm:px-6 py-5 sm:py-6 space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#1ed760]">
            Admin Studio
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-0.5">
            Artists & Approvals ({artists.length})
          </h1>
          {pendingCount > 0 ? (
            <p className="text-sm text-amber-400 mt-1 font-medium">
              {pendingCount} artist application(s) waiting for approval
            </p>
          ) : (
            <p className="text-xs text-[#b3b3b3] mt-1">
              Click any artist card to inspect tracks, albums, followers, and profile details.
            </p>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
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
              {tab} ({tabCounts[tab]})
            </button>
          ))}
        </div>

        <div className="relative flex items-center bg-[#242424] rounded-full h-10 px-4 w-full sm:w-72">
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
          {paginatedArtists.map((artist) => {
            const hasAvatar = Boolean(artist.avatar) && !brokenAvatars[artist.id];
            const displayName =
              artist.stageName || `${artist.firstName} ${artist.lastName}`;
            return (
              <div
                key={artist.id}
                onClick={() => setSelectedArtist(artist)}
                className="bg-[#181818] border border-white/[0.06] hover:border-white/20 hover:bg-[#1e1e1e] rounded-xl p-5 flex flex-col justify-between gap-4 transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    {hasAvatar ? (
                      <img
                        src={artist.avatar!}
                        alt={displayName}
                        onError={() =>
                          setBrokenAvatars((prev) => ({
                            ...prev,
                            [artist.id]: true,
                          }))
                        }
                        className="w-12 h-12 rounded-full object-cover ring-2 ring-[#1ed760]/30 shrink-0 shadow-md"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#1db954] to-[#064e3b] flex items-center justify-center shrink-0 ring-2 ring-white/10">
                        <Mic2 className="h-5 w-5 text-white" />
                      </div>
                    )}

                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-white group-hover:text-[#1ed760] transition-colors truncate flex items-center gap-1">
                        <span className="truncate">{displayName}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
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
                  <div className="flex items-center gap-3.5 text-xs text-[#b3b3b3]">
                    <span className="inline-flex items-center gap-1.5">
                      <Music className="h-3.5 w-3.5 text-[#1ed760]" />
                      {artist.totalSongs || 0} songs
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-sky-400" />
                      {artist.followerCount || 0} followers
                    </span>
                  </div>

                  <div
                    className="flex items-center gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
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
            );
          })}
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalItems={filtered.length}
          pageSize={pageSize}
          pageSizeOptions={[9, 18, 36]}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
          itemLabel="artists"
        />
      )}

      <AccountDetailDrawer
        userId={selectedArtist?.id || null}
        initialUser={selectedArtist}
        onClose={() => setSelectedArtist(null)}
        onStatusChange={handleUpdateStatus}
      />
    </div>
  );
}
