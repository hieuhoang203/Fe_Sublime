"use client";

import { useState, useRef, useEffect } from "react";
import {
  Search,
  Home,
  ChevronLeft,
  ChevronRight,
  Disc3,
  LogOut,
  Settings,
  Mic2,
  ShieldCheck,
  Headphones,
  Menu,
  Download,
  X,
  Music,
  Users,
  Album,
  ListMusic,
  Tag,
  Loader2,
} from "lucide-react";
import { NotificationBell } from "./notification-bell";
import { useAuth } from "@/contexts/auth-context";
import { useSidebar } from "@/contexts/sidebar-context";
import { useMusicPlayer } from "@/contexts/music-player-context";
import { useSongDrawer } from "@/contexts/song-drawer-context";
import {
  AXIOS_API,
  AlbumItem,
  AuthUser,
  GenreItem,
  SearchAllPayload,
  SongItem,
} from "@/api/api.service";
import { useRouter, usePathname } from "next/navigation";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface HeaderProps {
  userType: "admin" | "artist" | "user";
}

export function Header({ userType }: HeaderProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const { toggleMobile } = useSidebar();
  const { playSong } = useMusicPlayer();
  const { openDrawer } = useSongDrawer();
  const router = useRouter();
  const pathname = usePathname();

  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [userResults, setUserResults] = useState<SearchAllPayload | null>(null);
  const [artistResults, setArtistResults] = useState<{
    songs: SongItem[];
    albums: AlbumItem[];
  } | null>(null);
  const [adminResults, setAdminResults] = useState<{
    songs: SongItem[];
    users: AuthUser[];
    albums: AlbumItem[];
    genres: GenreItem[];
  } | null>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [isDesktopApp, setIsDesktopApp] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const desktopDownloadUrl =
    process.env.NEXT_PUBLIC_DESKTOP_DOWNLOAD_URL || "/api/download-desktop";

  useEffect(() => {
    if (typeof window !== "undefined") {
      const desktopFlag =
        Boolean(
          (window as unknown as { sublimeDesktop?: { isDesktop?: boolean } })
            .sublimeDesktop?.isDesktop
        ) || navigator.userAgent.includes("SublimeDesktop");
      setIsDesktopApp(desktopFlag);
    }
  }, []);

  const isHome = pathname === "/" || pathname === `/${userType}`;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced live API search across User, Artist, and Admin portals
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setUserResults(null);
      setArtistResults(null);
      setAdminResults(null);
      setSearching(false);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        if (userType === "user") {
          const res = await AXIOS_API.INTERACTION.search(trimmed, false);
          if (!cancelled && res.result?.status && res.data) {
            setUserResults(res.data);
          }
        } else if (userType === "artist" && isAuthenticated) {
          const [songsRes, albumsRes] = await Promise.all([
            AXIOS_API.SONG.getMySongs(trimmed).catch(() => null),
            AXIOS_API.ALBUM.getMyAlbums(trimmed).catch(() => null),
          ]);
          if (!cancelled) {
            setArtistResults({
              songs: songsRes?.result?.status && songsRes.data ? songsRes.data : [],
              albums: albumsRes?.result?.status && albumsRes.data ? albumsRes.data : [],
            });
          }
        } else if (userType === "admin" && isAuthenticated) {
          const [songsRes, usersRes, albumsRes, genresRes] = await Promise.all([
            AXIOS_API.SONG.getAllForAdmin(undefined, trimmed).catch(() => null),
            AXIOS_API.ADMIN_USER.getAll({ q: trimmed }).catch(() => null),
            AXIOS_API.ALBUM.getAllForAdmin(trimmed).catch(() => null),
            AXIOS_API.GENRE.getAll(trimmed).catch(() => null),
          ]);
          if (!cancelled) {
            setAdminResults({
              songs: songsRes?.result?.status && songsRes.data ? songsRes.data : [],
              users: usersRes?.result?.status && usersRes.data ? usersRes.data : [],
              albums: albumsRes?.result?.status && albumsRes.data ? albumsRes.data : [],
              genres: genresRes?.result?.status && genresRes.data ? genresRes.data : [],
            });
          }
        }
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, userType, isAuthenticated]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    const qs = trimmed ? `?q=${encodeURIComponent(trimmed)}` : "";
    setSearchOpen(false);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("sublime:search", { detail: trimmed }));
    }

    if (userType === "user") {
      router.push(`/user/search${qs}`);
    } else if (userType === "artist") {
      const target = pathname.startsWith("/artist/albums")
        ? `/artist/albums${qs}`
        : `/artist/songs${qs}`;
      router.push(target);
    } else if (userType === "admin") {
      let target = `/admin/songs${qs}`;
      if (pathname.startsWith("/admin/users")) target = `/admin/users${qs}`;
      else if (pathname.startsWith("/admin/artists")) target = `/admin/artists${qs}`;
      else if (pathname.startsWith("/admin/albums")) target = `/admin/albums${qs}`;
      else if (pathname.startsWith("/admin/genres")) target = `/admin/genres${qs}`;
      router.push(target);
    }
  };

  const handleLogout = () => {
    setMenuOpen(false);
    const wasAdmin = user?.role === "ADMIN" || pathname.startsWith("/admin");
    logout();
    router.push(wasAdmin ? "/admin/login" : "/");
  };

  const displayName = user
    ? user.stageName || `${user.firstName} ${user.lastName}`.trim()
    : "Guest";

  const initials = displayName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const hasDropdownContent = Boolean(query.trim()) && searchOpen;

  const userHasAnyResult = Boolean(
    userResults &&
      (userResults.songs.length > 0 ||
        userResults.artists.length > 0 ||
        userResults.albums.length > 0 ||
        userResults.playlists.length > 0)
  );
  const artistHasAnyResult = Boolean(
    artistResults &&
      (artistResults.songs.length > 0 || artistResults.albums.length > 0)
  );
  const adminHasAnyResult = Boolean(
    adminResults &&
      (adminResults.songs.length > 0 ||
        adminResults.users.length > 0 ||
        adminResults.albums.length > 0 ||
        adminResults.genres.length > 0)
  );

  return (
    <header className="h-14 sm:h-16 shrink-0 bg-black px-2 sm:px-3 flex items-center justify-between gap-2 sm:gap-4 relative z-30">
      {/* Left: Mobile Menu + Brand + History Navigation */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 lg:min-w-[180px]">
        <button
          type="button"
          onClick={toggleMobile}
          aria-label="Open navigation menu"
          className="md:hidden w-9 h-9 rounded-full bg-[#121212] hover:bg-[#1f1f1f] text-[#b3b3b3] hover:text-white flex items-center justify-center transition-colors shrink-0"
        >
          <Menu className="h-5 w-5" />
        </button>

        <Link
          href={
            userType === "admin"
              ? "/admin"
              : userType === "artist"
              ? "/artist"
              : "/"
          }
          className="pl-0.5 sm:pl-1.5 shrink-0"
        >
          <span className="hidden sm:inline-flex">
            <Logo size="md" showText={true} />
          </span>
          <span className="inline-flex sm:hidden">
            <Logo size="sm" showText={false} />
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-1.5 ml-2">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Go back"
            className="w-8 h-8 rounded-full bg-[#121212] hover:bg-[#1f1f1f] text-[#b3b3b3] hover:text-white flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => router.forward()}
            aria-label="Go forward"
            className="w-8 h-8 rounded-full bg-[#121212] hover:bg-[#1f1f1f] text-[#b3b3b3] hover:text-white flex items-center justify-center transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Center: Spotify Home Circle + Live Search Bar with Dropdown */}
      <div
        ref={searchRef}
        className="flex-1 min-w-0 max-w-[540px] flex items-center justify-center gap-2 relative"
      >
        <Link
          href={
            userType === "admin"
              ? "/admin"
              : userType === "artist"
              ? "/artist"
              : "/"
          }
          title="Home"
          className={cn(
            "hidden sm:flex w-10 h-10 sm:w-11 sm:h-11 rounded-full shrink-0 items-center justify-center transition-all duration-150 hover:scale-105",
            isHome
              ? "bg-[#1f1f1f] text-white"
              : "bg-[#1f1f1f] text-[#b3b3b3] hover:text-white hover:bg-[#2a2a2a]"
          )}
        >
          <Home className="h-5 w-5" />
        </Link>

        <form
          onSubmit={handleSearchSubmit}
          className="flex-1 min-w-0 relative flex items-center bg-[#1f1f1f] hover:bg-[#2a2a2a] focus-within:bg-[#2a2a2a] focus-within:ring-2 focus-within:ring-white rounded-full h-9 sm:h-11 px-3 sm:px-3.5 transition-all duration-150"
        >
          <Search className="h-4 w-4 sm:h-5 sm:w-5 text-[#b3b3b3] shrink-0 mr-2 sm:mr-3" />
          <input
            type="text"
            value={query}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder={
              userType === "admin"
                ? "Search songs, users, artists, albums..."
                : userType === "artist"
                ? "Search your tracks & albums..."
                : "What do you want to play?"
            }
            className="w-full min-w-0 bg-transparent text-xs sm:text-sm text-white placeholder:text-[#b3b3b3] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSearchOpen(false);
              }}
              aria-label="Clear search"
              className="text-[#b3b3b3] hover:text-white p-1 shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          {userType === "user" && (
            <Link
              href="/user/search"
              title="Browse"
              className="hidden sm:inline-flex pl-3 ml-1.5 border-l border-white/15 text-[#b3b3b3] hover:text-white transition-colors"
            >
              <Disc3 className="h-5 w-5" />
            </Link>
          )}
        </form>

        {/* Live Instant Search Results Popover */}
        {hasDropdownContent && (
          <div className="fixed sm:absolute left-2 right-2 sm:left-12 sm:right-0 top-14 sm:top-full sm:mt-2 bg-[#181818] border border-white/10 rounded-xl shadow-2xl max-h-[70dvh] overflow-y-auto z-50 p-2 space-y-2">
            {searching ? (
              <div className="flex items-center justify-center py-6 text-xs text-[#b3b3b3] gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-[#1ed760]" />
                <span>Searching...</span>
              </div>
            ) : userType === "user" ? (
              !userHasAnyResult ? (
                <p className="text-xs text-[#b3b3b3] text-center py-6">
                  No results for &ldquo;{query.trim()}&rdquo;
                </p>
              ) : (
                <>
                  {userResults!.songs.length > 0 && (
                    <div className="space-y-0.5">
                      <p className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#8a8a8a]">
                        Songs
                      </p>
                      {userResults!.songs.slice(0, 5).map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            const playableList = userResults!.songs.map((item) => ({
                              id: item.id,
                              title: item.name,
                              artist: item.artistName,
                              artists: item.artists,
                              album: item.albumName || "Single",
                              duration: item.duration || 0,
                              audioUrl: item.audio,
                              coverUrl: item.avatar || "",
                              genre: item.genreName,
                              lyrics: item.lyrics,
                            }));
                            const playable =
                              playableList.find((item) => item.id === s.id) ||
                              playableList[0];
                            playSong(playable, playableList);
                            openDrawer(playable);
                            setSearchOpen(false);
                          }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-white/10 text-left transition-colors"
                        >
                          <div className="w-9 h-9 rounded bg-[#282828] overflow-hidden shrink-0 flex items-center justify-center">
                            {s.avatar ? (
                              <img
                                src={s.avatar}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Music className="h-4 w-4 text-[#b3b3b3]" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-white truncate">
                              {s.name}
                            </p>
                            <p className="text-[11px] text-[#b3b3b3] truncate">
                              {s.artistName}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {userResults!.artists.length > 0 && (
                    <div className="space-y-0.5 pt-1 border-t border-white/[0.06]">
                      <p className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#8a8a8a]">
                        Artists
                      </p>
                      {userResults!.artists.slice(0, 4).map((a) => (
                        <Link
                          key={a.id}
                          href={`/user/artist/${a.id}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-white/10 transition-colors"
                        >
                          <div className="w-9 h-9 rounded-full bg-[#282828] overflow-hidden shrink-0 flex items-center justify-center">
                            {a.avatar ? (
                              <img
                                src={a.avatar}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Mic2 className="h-4 w-4 text-[#1ed760]" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-white truncate">
                              {a.name}
                            </p>
                            <p className="text-[11px] text-[#b3b3b3]">
                              Artist • {a.followers} followers
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}

                  {userResults!.albums && userResults!.albums.length > 0 && (
                    <div className="space-y-0.5 pt-1 border-t border-white/[0.06]">
                      <p className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#8a8a8a]">
                        Albums
                      </p>
                      {userResults!.albums.slice(0, 3).map((alb) => (
                        <Link
                          key={alb.id}
                          href={`/user/album/${alb.id}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-white/10 transition-colors"
                        >
                          <div className="w-9 h-9 rounded bg-[#282828] overflow-hidden shrink-0 flex items-center justify-center">
                            {alb.coverImage ? (
                              <img
                                src={alb.coverImage}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Disc3 className="h-4 w-4 text-[#1ed760]" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-white truncate">
                              {alb.title}
                            </p>
                            <p className="text-[11px] text-[#b3b3b3] truncate">
                              Album • {alb.artist}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}

                  {userResults!.playlists.length > 0 && (
                    <div className="space-y-0.5 pt-1 border-t border-white/[0.06]">
                      <p className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#8a8a8a]">
                        Playlists
                      </p>
                      {userResults!.playlists.slice(0, 3).map((pl) => (
                        <Link
                          key={pl.id}
                          href={`/user/playlist/${pl.id}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-white/10 transition-colors"
                        >
                          <div className="w-9 h-9 rounded bg-[#282828] overflow-hidden shrink-0 flex items-center justify-center">
                            {pl.coverImage ? (
                              <img
                                src={pl.coverImage}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <ListMusic className="h-4 w-4 text-[#1ed760]" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-white truncate">
                              {pl.name}
                            </p>
                            <p className="text-[11px] text-[#b3b3b3] truncate">
                              Playlist • {pl.owner}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}

                  <div className="pt-1 border-t border-white/[0.08]">
                    <Link
                      href={`/user/search?q=${encodeURIComponent(query.trim())}`}
                      onClick={() => setSearchOpen(false)}
                      className="block w-full text-center py-2 text-xs font-bold text-[#1ed760] hover:bg-white/5 rounded-lg"
                    >
                      See all results for &ldquo;{query.trim()}&rdquo;
                    </Link>
                  </div>
                </>
              )
            ) : userType === "artist" ? (
              !artistHasAnyResult ? (
                <p className="text-xs text-[#b3b3b3] text-center py-6">
                  No matching tracks or albums for &ldquo;{query.trim()}&rdquo;
                </p>
              ) : (
                <>
                  {artistResults!.songs.length > 0 && (
                    <div className="space-y-0.5">
                      <p className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#8a8a8a]">
                        My Tracks ({artistResults!.songs.length})
                      </p>
                      {artistResults!.songs.slice(0, 5).map((s) => (
                        <Link
                          key={s.id}
                          href={`/artist/songs?q=${encodeURIComponent(s.name)}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-white/10 transition-colors"
                        >
                          <Music className="h-4 w-4 text-[#1ed760] shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-white truncate">
                              {s.name}
                            </p>
                            <p className="text-[11px] text-[#b3b3b3] truncate">
                              {s.artistName}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                  {artistResults!.albums.length > 0 && (
                    <div className="space-y-0.5 pt-1 border-t border-white/[0.06]">
                      <p className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#8a8a8a]">
                        My Albums ({artistResults!.albums.length})
                      </p>
                      {artistResults!.albums.slice(0, 4).map((a) => (
                        <Link
                          key={a.id}
                          href={`/artist/albums?q=${encodeURIComponent(a.title)}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-white/10 transition-colors"
                        >
                          <Album className="h-4 w-4 text-purple-400 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-white truncate">
                              {a.title}
                            </p>
                            <p className="text-[11px] text-[#b3b3b3]">
                              {a.totalTracks} tracks
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </>
              )
            ) : !adminHasAnyResult ? (
              <p className="text-xs text-[#b3b3b3] text-center py-6">
                No admin records found for &ldquo;{query.trim()}&rdquo;
              </p>
            ) : (
              <>
                {adminResults!.songs.length > 0 && (
                  <div className="space-y-0.5">
                    <p className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#8a8a8a]">
                      Songs ({adminResults!.songs.length})
                    </p>
                    {adminResults!.songs.slice(0, 4).map((s) => (
                      <Link
                        key={s.id}
                        href={`/admin/songs?q=${encodeURIComponent(s.name)}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-white/10 transition-colors"
                      >
                        <Music className="h-4 w-4 text-[#1ed760] shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-white truncate">
                            {s.name}
                          </p>
                          <p className="text-[11px] text-[#b3b3b3] truncate">
                            {s.artistName}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
                {adminResults!.users.length > 0 && (
                  <div className="space-y-0.5 pt-1 border-t border-white/[0.06]">
                    <p className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#8a8a8a]">
                      Accounts ({adminResults!.users.length})
                    </p>
                    {adminResults!.users.slice(0, 4).map((u) => (
                      <Link
                        key={u.id}
                        href={
                          u.role === "ARTIST"
                            ? `/admin/artists?q=${encodeURIComponent(u.email)}`
                            : `/admin/users?q=${encodeURIComponent(u.email)}`
                        }
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-white/10 transition-colors"
                      >
                        <Users className="h-4 w-4 text-sky-400 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-white truncate">
                            {u.stageName || `${u.firstName} ${u.lastName}`}
                          </p>
                          <p className="text-[11px] text-[#b3b3b3] truncate">
                            {u.email} • {u.role}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
                {adminResults!.albums.length > 0 && (
                  <div className="space-y-0.5 pt-1 border-t border-white/[0.06]">
                    <p className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#8a8a8a]">
                      Albums ({adminResults!.albums.length})
                    </p>
                    {adminResults!.albums.slice(0, 3).map((a) => (
                      <Link
                        key={a.id}
                        href={`/admin/albums?q=${encodeURIComponent(a.title)}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-white/10 transition-colors"
                      >
                        <Album className="h-4 w-4 text-purple-400 shrink-0" />
                        <p className="text-xs font-semibold text-white truncate">
                          {a.title} — {a.artist}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
                {adminResults!.genres.length > 0 && (
                  <div className="space-y-0.5 pt-1 border-t border-white/[0.06]">
                    <p className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#8a8a8a]">
                      Genres ({adminResults!.genres.length})
                    </p>
                    {adminResults!.genres.slice(0, 3).map((g) => (
                      <Link
                        key={g.id}
                        href={`/admin/genres?q=${encodeURIComponent(g.name)}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-white/10 transition-colors"
                      >
                        <Tag className="h-4 w-4 text-amber-400 shrink-0" />
                        <p className="text-xs font-semibold text-white truncate">
                          {g.name}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Right: Install Desktop App + Auth Actions OR User Account Menu */}
      <div className="flex items-center justify-end gap-1.5 sm:gap-2 shrink-0 lg:min-w-[180px]">
        {!isDesktopApp && (
          <a
            href={desktopDownloadUrl}
            title="Download Sublime for Windows (.exe)"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-[#b3b3b3] hover:text-white hover:scale-105 transition-all whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Install App</span>
          </a>
        )}
        {!isAuthenticated ? (
          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/register"
              className="hidden xs:inline-block sm:inline-block text-xs sm:text-sm font-bold text-[#b3b3b3] hover:text-white hover:scale-105 px-2.5 sm:px-4 py-2 transition-all whitespace-nowrap"
            >
              Sign up
            </Link>
            <Button
              variant="default"
              size="sm"
              asChild
              className="h-9 sm:h-10 px-4 sm:px-6 text-xs sm:text-sm"
            >
              <Link href="/login">Log in</Link>
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-1 sm:gap-2" ref={menuRef}>
            <NotificationBell />

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                title={displayName}
                className="w-10 h-10 rounded-full bg-[#1f1f1f] p-1 hover:scale-105 transition-transform flex items-center justify-center overflow-hidden"
              >
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={displayName}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-[#1ed760] text-black text-xs font-extrabold flex items-center justify-center">
                    {initials}
                  </div>
                )}
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-md bg-[#282828] border border-white/10 shadow-2xl p-1.5 z-50">
                  <div className="px-3 py-2.5 border-b border-white/10 mb-1">
                    <p className="text-sm font-bold text-white truncate">
                      {displayName}
                    </p>
                    <p className="text-xs text-[#b3b3b3] truncate">
                      {user?.email}
                    </p>
                    <span className="inline-block mt-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#1ed760]/15 text-[#1ed760]">
                      {user?.role}
                    </span>
                  </div>

                  {user?.role === "ARTIST" && !pathname.startsWith("/artist") && (
                    <Link
                      href="/artist"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-sm text-sm text-white hover:bg-white/10 transition-colors"
                    >
                      <Mic2 className="h-4 w-4 text-[#1ed760]" />
                      Artist Studio
                    </Link>
                  )}

                  {user?.role === "ADMIN" && !pathname.startsWith("/admin") && (
                    <Link
                      href="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-sm text-sm text-white hover:bg-white/10 transition-colors"
                    >
                      <ShieldCheck className="h-4 w-4 text-[#1ed760]" />
                      Admin Console
                    </Link>
                  )}

                  {(pathname.startsWith("/artist") ||
                    pathname.startsWith("/admin")) && (
                    <Link
                      href="/"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-sm text-sm text-white hover:bg-white/10 transition-colors"
                    >
                      <Headphones className="h-4 w-4 text-[#1ed760]" />
                      Music Player
                    </Link>
                  )}

                  <Link
                    href={`/${userType}/settings`}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-sm text-sm text-white hover:bg-white/10 transition-colors"
                  >
                    <Settings className="h-4 w-4 text-[#b3b3b3]" />
                    Settings
                  </Link>

                  <div className="my-1 border-t border-white/10" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-sm text-sm text-white hover:bg-white/10 transition-colors text-left"
                  >
                    <LogOut className="h-4 w-4 text-[#b3b3b3]" />
                    Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
