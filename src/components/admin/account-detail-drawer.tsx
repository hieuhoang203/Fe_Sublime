"use client";

import { useEffect, useState } from "react";
import { AXIOS_API, AdminUserDetail, AuthUser } from "@/api/api.service";
import { Button } from "@/components/ui/button";
import {
  X,
  Mail,
  MapPin,
  Calendar,
  Music,
  Disc3,
  Heart,
  ListMusic,
  Users,
  Clock,
  Mic2,
  Shield,
  Check,
  UserX,
  Trash2,
  Loader2,
  Globe,
  Lock,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AccountDetailDrawerProps {
  userId: string | null;
  initialUser?: AuthUser | null;
  onClose: () => void;
  onStatusChange?: (user: AuthUser, status: 1 | 2) => Promise<void> | void;
  onDelete?: (user: AuthUser) => Promise<void> | void;
}

const formatDuration = (sec?: number) => {
  if (!sec || sec <= 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? "0" : ""}${s}`;
};

const formatDate = (iso?: string | null) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getInitials = (u?: Pick<AuthUser, "firstName" | "lastName" | "stageName"> | null) => {
  if (!u) return "?";
  const base = u.stageName?.trim() || `${u.firstName || ""} ${u.lastName || ""}`.trim();
  if (!base) return "?";
  const parts = base.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export function AccountDetailDrawer({
  userId,
  initialUser,
  onClose,
  onStatusChange,
  onDelete,
}: AccountDetailDrawerProps) {
  const [detail, setDetail] = useState<AdminUserDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState(false);
  const [artistTab, setArtistTab] = useState<"songs" | "albums">("songs");
  const [userTab, setUserTab] = useState<"playlists" | "liked" | "following" | "recent">("playlists");
  const [actionBusy, setActionBusy] = useState(false);

  useEffect(() => {
    if (!userId) {
      setDetail(null);
      return;
    }
    setAvatarError(false);
    setError(null);
    setLoading(true);
    setArtistTab("songs");
    setUserTab("playlists");

    let cancelled = false;
    AXIOS_API.ADMIN_USER.getDetail(userId)
      .then((res) => {
        if (cancelled) return;
        if (res.result?.status && res.data) {
          setDetail(res.data);
        } else {
          setError(res.result?.responseMessage || "Failed to load account details.");
        }
      })
      .catch(() => {
        if (!cancelled) setError("Unable to load account details from server.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [userId, onClose]);

  if (!userId) return null;

  const account: AuthUser | null = detail || initialUser || null;
  const isArtist = account?.role === "ARTIST";
  const isAdmin = account?.role === "ADMIN";
  const displayName =
    isArtist && account?.stageName
      ? account.stageName
      : account
      ? `${account.firstName} ${account.lastName}`.trim()
      : "Account";

  const handleAction = async (fn?: () => Promise<void> | void) => {
    if (!fn) return;
    setActionBusy(true);
    try {
      await fn();
      if (userId) {
        const refreshed = await AXIOS_API.ADMIN_USER.getDetail(userId);
        if (refreshed.result?.status && refreshed.data) {
          setDetail(refreshed.data);
        }
      }
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-[2px] transition-opacity"
      />

      {/* Slide-over Panel */}
      <aside className="relative z-10 w-full max-w-xl bg-[#121212] border-l border-white/10 h-full flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-right duration-200">
        {/* Top Banner */}
        <div
          className={cn(
            "relative px-6 pt-5 pb-6 border-b border-white/[0.08]",
            isArtist
              ? "bg-gradient-to-br from-[#1db954]/25 via-[#14261c] to-[#121212]"
              : isAdmin
              ? "bg-gradient-to-br from-violet-500/25 via-[#1c162b] to-[#121212]"
              : "bg-gradient-to-br from-sky-500/20 via-[#141e29] to-[#121212]"
          )}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail panel"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/40 hover:bg-black/70 text-[#b3b3b3] hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-start gap-4 pr-10">
            {/* Avatar */}
            <div className="relative shrink-0">
              {account?.avatar && !avatarError ? (
                <img
                  src={account.avatar}
                  alt={displayName}
                  onError={() => setAvatarError(true)}
                  className="w-20 h-20 rounded-full object-cover ring-2 ring-white/15 shadow-lg"
                />
              ) : (
                <div
                  className={cn(
                    "w-20 h-20 rounded-full flex items-center justify-center text-xl font-black text-white ring-2 ring-white/15 shadow-lg",
                    isArtist
                      ? "bg-gradient-to-br from-[#1db954] to-[#064e3b]"
                      : isAdmin
                      ? "bg-gradient-to-br from-violet-500 to-purple-900"
                      : "bg-gradient-to-br from-sky-500 to-indigo-800"
                  )}
                >
                  {isArtist ? (
                    <Mic2 className="h-8 w-8 text-white" />
                  ) : isAdmin ? (
                    <Shield className="h-8 w-8 text-white" />
                  ) : (
                    getInitials(account)
                  )}
                </div>
              )}
            </div>

            {/* Identity */}
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full",
                    isArtist
                      ? "bg-[#1ed760]/20 text-[#1ed760]"
                      : isAdmin
                      ? "bg-violet-500/20 text-violet-300"
                      : "bg-sky-500/20 text-sky-300"
                  )}
                >
                  {account?.role || "USER"}
                </span>
                {account && (
                  <span
                    className={cn(
                      "text-[10px] font-bold px-2 py-0.5 rounded-full",
                      account.status === 1
                        ? "bg-[#1ed760]/15 text-[#1ed760]"
                        : account.status === 0
                        ? "bg-amber-500/15 text-amber-400"
                        : "bg-[#f15e6c]/15 text-[#f15e6c]"
                    )}
                  >
                    {account.status === 1
                      ? isArtist
                        ? "Approved"
                        : "Active"
                      : account.status === 0
                      ? "Pending"
                      : "Suspended"}
                  </span>
                )}
              </div>

              <h2 className="text-2xl font-black text-white tracking-tight truncate mt-1.5">
                {displayName}
              </h2>

              {isArtist && account?.stageName && (
                <p className="text-xs text-[#b3b3b3] truncate">
                  Real name: {account.firstName} {account.lastName}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-[#b3b3b3]">
                {account?.email && (
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Mail className="h-3.5 w-3.5 text-[#727272] shrink-0" />
                    <span className="truncate">{account.email}</span>
                  </span>
                )}
                {account?.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#727272] shrink-0" />
                    {account.location}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-[#727272] shrink-0" />
                  Joined {formatDate(account?.createdDate)}
                </span>
              </div>
            </div>
          </div>

          {/* Bio */}
          {account?.bio && (
            <p className="mt-4 text-xs text-[#d1d1d1] leading-relaxed bg-black/25 border border-white/[0.06] rounded-lg px-3.5 py-2.5">
              {account.bio}
            </p>
          )}

          {/* Quick Actions */}
          {account && !isAdmin && (onStatusChange || onDelete) && (
            <div className="flex flex-wrap items-center gap-2 mt-4">
              {onStatusChange && account.status !== 1 && (
                <Button
                  size="sm"
                  variant="spotify"
                  disabled={actionBusy}
                  onClick={() => handleAction(() => onStatusChange(account, 1))}
                >
                  <Check className="h-3.5 w-3.5 mr-1" />
                  {isArtist ? "Approve Artist" : "Activate"}
                </Button>
              )}
              {onStatusChange && account.status !== 2 && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={actionBusy}
                  onClick={() => handleAction(() => onStatusChange(account, 2))}
                  className="text-amber-400 border-amber-500/40 hover:border-amber-400"
                >
                  <UserX className="h-3.5 w-3.5 mr-1" />
                  Suspend
                </Button>
              )}
              {onDelete && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={actionBusy}
                  onClick={() => {
                    onDelete(account);
                  }}
                  className="text-[#f15e6c] border-[#f15e6c]/40 hover:border-[#f15e6c] ml-auto"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-1" />
                  Delete
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-[#b3b3b3] gap-2.5">
              <Loader2 className="h-6 w-6 animate-spin text-[#1ed760]" />
              <span className="text-xs">Loading account insights...</span>
            </div>
          ) : error ? (
            <div className="p-4 rounded-lg bg-[#f15e6c]/15 border border-[#f15e6c]/30 text-sm text-[#f15e6c]">
              {error}
            </div>
          ) : detail ? (
            <>
              {/* Role-Specific KPI Strip */}
              {isArtist ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <KpiCard
                    label="Total Tracks"
                    value={detail.stats?.totalSongs ?? 0}
                    icon={<Music className="h-3.5 w-3.5 text-[#1ed760]" />}
                  />
                  <KpiCard
                    label="Approved"
                    value={detail.stats?.approvedSongs ?? 0}
                    accent="text-[#1ed760]"
                    icon={<Check className="h-3.5 w-3.5 text-[#1ed760]" />}
                  />
                  <KpiCard
                    label="Pending"
                    value={detail.stats?.pendingSongs ?? 0}
                    accent="text-amber-400"
                    icon={<Clock className="h-3.5 w-3.5 text-amber-400" />}
                  />
                  <KpiCard
                    label="Followers"
                    value={detail.stats?.followerCount ?? 0}
                    icon={<Users className="h-3.5 w-3.5 text-sky-400" />}
                  />
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <KpiCard
                    label="Liked Songs"
                    value={detail.stats?.likedSongsCount ?? 0}
                    icon={<Heart className="h-3.5 w-3.5 text-[#1ed760]" />}
                  />
                  <KpiCard
                    label="Playlists"
                    value={detail.stats?.playlistCount ?? 0}
                    icon={<ListMusic className="h-3.5 w-3.5 text-violet-400" />}
                  />
                  <KpiCard
                    label="Following"
                    value={detail.stats?.followingCount ?? 0}
                    icon={<Users className="h-3.5 w-3.5 text-sky-400" />}
                  />
                  <KpiCard
                    label="Recent Plays"
                    value={detail.stats?.recentPlaysCount ?? 0}
                    icon={<Clock className="h-3.5 w-3.5 text-amber-400" />}
                  />
                </div>
              )}

              {/* Role-Specific Content Tabs */}
              {isArtist ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 border-b border-white/[0.08] pb-2.5">
                    <TabButton
                      active={artistTab === "songs"}
                      onClick={() => setArtistTab("songs")}
                    >
                      Tracks ({detail.songs?.length ?? 0})
                    </TabButton>
                    <TabButton
                      active={artistTab === "albums"}
                      onClick={() => setArtistTab("albums")}
                    >
                      Albums ({detail.albums?.length ?? 0})
                    </TabButton>
                  </div>

                  {artistTab === "songs" ? (
                    detail.songs && detail.songs.length > 0 ? (
                      <div className="space-y-2">
                        {detail.songs.map((song) => (
                          <div
                            key={song.id}
                            className="flex items-center gap-3 p-2.5 rounded-lg bg-[#181818] border border-white/[0.05] hover:bg-[#1f1f1f] transition-colors"
                          >
                            {song.avatar ? (
                              <img
                                src={song.avatar}
                                alt={song.name}
                                className="w-10 h-10 rounded object-cover shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded bg-[#282828] flex items-center justify-center shrink-0">
                                <Music className="h-4 w-4 text-[#b3b3b3]" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-white truncate">
                                {song.name}
                              </p>
                              <p className="text-[11px] text-[#b3b3b3]">
                                {formatDuration(song.duration)}
                                {song.releaseDate ? ` • ${song.releaseDate}` : ""}
                              </p>
                            </div>
                            <span
                              className={cn(
                                "text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0",
                                song.status === 1
                                  ? "bg-[#1ed760]/15 text-[#1ed760]"
                                  : song.status === 0
                                  ? "bg-amber-500/15 text-amber-400"
                                  : "bg-[#f15e6c]/15 text-[#f15e6c]"
                              )}
                            >
                              {song.status === 1
                                ? "Approved"
                                : song.status === 0
                                ? "Pending"
                                : "Rejected"}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <EmptySection
                        icon={<Music className="h-7 w-7 text-[#727272]" />}
                        text="This artist hasn't uploaded any tracks yet."
                      />
                    )
                  ) : detail.albums && detail.albums.length > 0 ? (
                    <div className="space-y-2">
                      {detail.albums.map((album) => (
                        <div
                          key={album.id}
                          className="flex items-center gap-3 p-2.5 rounded-lg bg-[#181818] border border-white/[0.05]"
                        >
                          {album.avatar ? (
                            <img
                              src={album.avatar}
                              alt={album.name}
                              className="w-10 h-10 rounded object-cover shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded bg-[#282828] flex items-center justify-center shrink-0">
                              <Disc3 className="h-4 w-4 text-[#b3b3b3]" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-white truncate">
                              {album.name}
                            </p>
                            <p className="text-[11px] text-[#b3b3b3] truncate">
                              {album.totalTrack} tracks
                              {album.recordLabel ? ` • ${album.recordLabel}` : ""}
                            </p>
                          </div>
                          <span className="text-[11px] text-[#727272] shrink-0">
                            {formatDate(album.createdDate)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <EmptySection
                      icon={<Disc3 className="h-7 w-7 text-[#727272]" />}
                      text="No albums published yet."
                    />
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-2.5">
                    <TabButton
                      active={userTab === "playlists"}
                      onClick={() => setUserTab("playlists")}
                    >
                      Playlists ({detail.playlists?.length ?? 0})
                    </TabButton>
                    <TabButton
                      active={userTab === "liked"}
                      onClick={() => setUserTab("liked")}
                    >
                      Liked ({detail.stats?.likedSongsCount ?? 0})
                    </TabButton>
                    <TabButton
                      active={userTab === "following"}
                      onClick={() => setUserTab("following")}
                    >
                      Following ({detail.stats?.followingCount ?? 0})
                    </TabButton>
                    <TabButton
                      active={userTab === "recent"}
                      onClick={() => setUserTab("recent")}
                    >
                      Recent ({detail.recentSongs?.length ?? 0})
                    </TabButton>
                  </div>

                  {userTab === "playlists" &&
                    (detail.playlists && detail.playlists.length > 0 ? (
                      <div className="space-y-2">
                        {detail.playlists.map((pl) => (
                          <div
                            key={pl.id}
                            className="flex items-center gap-3 p-2.5 rounded-lg bg-[#181818] border border-white/[0.05]"
                          >
                            {pl.avatar ? (
                              <img
                                src={pl.avatar}
                                alt={pl.name}
                                className="w-10 h-10 rounded object-cover shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded bg-[#282828] flex items-center justify-center shrink-0">
                                <ListMusic className="h-4 w-4 text-[#b3b3b3]" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-white truncate">
                                {pl.name}
                              </p>
                              <p className="text-[11px] text-[#b3b3b3]">
                                Created {formatDate(pl.createdDate)}
                              </p>
                            </div>
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/[0.06] text-[#b3b3b3]">
                              {pl.makePublic ? (
                                <>
                                  <Globe className="h-3 w-3 text-[#1ed760]" />
                                  Public
                                </>
                              ) : (
                                <>
                                  <Lock className="h-3 w-3 text-[#727272]" />
                                  Private
                                </>
                              )}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <EmptySection
                        icon={<ListMusic className="h-7 w-7 text-[#727272]" />}
                        text="No playlists created yet."
                      />
                    ))}

                  {userTab === "liked" &&
                    (detail.likedSongs && detail.likedSongs.length > 0 ? (
                      <div className="space-y-2">
                        {detail.likedSongs.map((song) => (
                          <div
                            key={song.id}
                            className="flex items-center gap-3 p-2.5 rounded-lg bg-[#181818] border border-white/[0.05]"
                          >
                            {song.avatar ? (
                              <img
                                src={song.avatar}
                                alt={song.name}
                                className="w-10 h-10 rounded object-cover shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded bg-[#282828] flex items-center justify-center shrink-0">
                                <Heart className="h-4 w-4 text-[#1ed760]" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-white truncate">
                                {song.name}
                              </p>
                              <p className="text-[11px] text-[#b3b3b3]">
                                {formatDuration(song.duration)}
                              </p>
                            </div>
                            <span className="text-[11px] text-[#727272] shrink-0">
                              {formatDate(song.likedAt)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <EmptySection
                        icon={<Heart className="h-7 w-7 text-[#727272]" />}
                        text="No liked songs yet."
                      />
                    ))}

                  {userTab === "following" &&
                    (detail.followingArtists && detail.followingArtists.length > 0 ? (
                      <div className="space-y-2">
                        {detail.followingArtists.map((artist) => (
                          <div
                            key={artist.id}
                            className="flex items-center gap-3 p-2.5 rounded-lg bg-[#181818] border border-white/[0.05]"
                          >
                            {artist.avatar ? (
                              <img
                                src={artist.avatar}
                                alt={artist.stageName || artist.firstName}
                                className="w-10 h-10 rounded-full object-cover shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#1db954] to-[#064e3b] flex items-center justify-center shrink-0">
                                <Mic2 className="h-4 w-4 text-white" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-white truncate">
                                {artist.stageName ||
                                  `${artist.firstName} ${artist.lastName}`}
                              </p>
                              <p className="text-[11px] text-[#b3b3b3] truncate">
                                {artist.email}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <EmptySection
                        icon={<Users className="h-7 w-7 text-[#727272]" />}
                        text="Not following any artists yet."
                      />
                    ))}

                  {userTab === "recent" &&
                    (detail.recentSongs && detail.recentSongs.length > 0 ? (
                      <div className="space-y-2">
                        {detail.recentSongs.map((song, idx) => (
                          <div
                            key={`${song.id}-${idx}`}
                            className="flex items-center gap-3 p-2.5 rounded-lg bg-[#181818] border border-white/[0.05]"
                          >
                            {song.avatar ? (
                              <img
                                src={song.avatar}
                                alt={song.name}
                                className="w-10 h-10 rounded object-cover shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded bg-[#282828] flex items-center justify-center shrink-0">
                                <Music className="h-4 w-4 text-[#b3b3b3]" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-white truncate">
                                {song.name}
                              </p>
                              <p className="text-[11px] text-[#b3b3b3]">
                                {formatDuration(song.duration)}
                              </p>
                            </div>
                            <span className="text-[11px] text-[#727272] shrink-0">
                              {formatDate(song.playedAt)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <EmptySection
                        icon={<Clock className="h-7 w-7 text-[#727272]" />}
                        text="No listening activity recorded yet."
                      />
                    ))}
                </div>
              )}
            </>
          ) : null}
        </div>
      </aside>
    </div>
  );
}

function KpiCard({
  label,
  value,
  icon,
  accent,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  accent?: string;
}) {
  return (
    <div className="rounded-lg bg-[#181818] border border-white/[0.06] px-3.5 py-3">
      <div className="flex items-center justify-between text-[11px] font-semibold text-[#b3b3b3]">
        <span>{label}</span>
        {icon}
      </div>
      <p className={cn("text-xl font-black mt-1", accent || "text-white")}>
        {value}
      </p>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "px-3 py-1.5 rounded-full text-xs font-bold transition-colors",
        active
          ? "bg-white text-black"
          : "bg-[#232323] text-[#b3b3b3] hover:text-white hover:bg-[#2a2a2a]"
      )}
    >
      {children}
    </button>
  );
}

function EmptySection({
  icon,
  text,
}: {
  icon: React.ReactNode;
  text: string;
}) {
  return (
    <div className="py-10 text-center rounded-lg bg-[#181818]/60 border border-white/[0.05] space-y-2">
      <div className="flex justify-center">{icon}</div>
      <p className="text-xs text-[#b3b3b3]">{text}</p>
    </div>
  );
}
