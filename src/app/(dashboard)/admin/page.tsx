"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AXIOS_API, AuthUser, SongItem } from "@/api/api.service";
import {
  Users,
  Music,
  Mic2,
  Tag,
  Mail,
  ArrowUpRight,
  Loader2,
  Clock,
} from "lucide-react";

export default function AdminDashboard() {
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [songs, setSongs] = useState<SongItem[]>([]);
  const [genreCount, setGenreCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      AXIOS_API.ADMIN_USER.getAll(),
      AXIOS_API.SONG.getAllForAdmin(),
      AXIOS_API.GENRE.getAll(),
    ])
      .then(([uRes, sRes, gRes]) => {
        if (uRes.result?.status && uRes.data) setUsers(uRes.data);
        if (sRes.result?.status && sRes.data) setSongs(sRes.data);
        if (gRes.result?.status && gRes.data) setGenreCount(gRes.data.length);
      })
      .finally(() => setLoading(false));
  }, []);

  const artists = users.filter((u) => u.role === "ARTIST");
  const pendingArtists = artists.filter((a) => a.status === 0).length;
  const pendingSongs = songs.filter((s) => s.status === 0).length;

  const stats = [
    {
      title: "Total Users",
      value: String(users.length),
      sub: `${users.filter((u) => u.role === "USER").length} listeners`,
      icon: Users,
    },
    {
      title: "Total Artists",
      value: String(artists.length),
      sub: `${pendingArtists} pending approval`,
      icon: Mic2,
    },
    {
      title: "Total Songs",
      value: String(songs.length),
      sub: `${pendingSongs} pending moderation`,
      icon: Music,
    },
    {
      title: "Music Genres",
      value: String(genreCount),
      sub: "Active categories",
      icon: Tag,
    },
  ];

  return (
    <div className="min-h-full bg-gradient-to-b from-[#1e2d4a]/50 via-[#121212] to-[#121212] bg-[length:100%_280px] bg-no-repeat px-6 py-6 space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#1ed760]">
          Admin Studio
        </span>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white mt-1">
          Platform Overview
        </h1>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-[#b3b3b3] gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-[#1ed760]" />
          <span>Loading live platform statistics...</span>
        </div>
      ) : (
        <>
          {/* Live KPI Cards */}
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
                <p className="mt-2 text-xs font-medium text-[#b3b3b3]">
                  {stat.sub}
                </p>
              </div>
            ))}
          </section>

          {/* Latest Songs & Latest Users */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-[#181818] border border-white/[0.06] rounded-lg p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">Recent Uploads</h2>
                <Link
                  href="/admin/songs"
                  className="text-xs font-bold text-[#b3b3b3] hover:text-white hover:underline"
                >
                  Moderate all
                </Link>
              </div>
              {songs.length === 0 ? (
                <p className="text-sm text-[#b3b3b3] py-6 text-center">
                  No songs uploaded yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {songs.slice(0, 5).map((song) => (
                    <div
                      key={song.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-md bg-white/[0.03]"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {song.name}
                        </p>
                        <p className="text-xs text-[#b3b3b3] truncate">
                          {song.artistName}
                        </p>
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/10 text-white shrink-0">
                        {song.status === 1
                          ? "Approved"
                          : song.status === 0
                          ? "Pending"
                          : "Rejected"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="bg-[#181818] border border-white/[0.06] rounded-lg p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">Newest Accounts</h2>
                <Link
                  href="/admin/users"
                  className="text-xs font-bold text-[#b3b3b3] hover:text-white hover:underline"
                >
                  Manage users
                </Link>
              </div>
              <div className="space-y-2">
                {users.slice(0, 5).map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-md bg-white/[0.03]"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {u.stageName || `${u.firstName} ${u.lastName}`}
                      </p>
                      <p className="text-xs text-[#b3b3b3] truncate">{u.email}</p>
                    </div>
                    <span className="text-[11px] font-bold text-[#1ed760] flex items-center gap-1 shrink-0">
                      <Clock className="h-3 w-3" />
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </>
      )}

      {/* Quick Admin Modules */}
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 pb-4">
        {[
          { title: "Users", desc: "Accounts & status", href: "/admin/users", icon: Users },
          { title: "Artists", desc: "Approve creators", href: "/admin/artists", icon: Mic2 },
          { title: "Songs", desc: "Moderate tracks", href: "/admin/songs", icon: Music },
          { title: "Genres", desc: "Music categories", href: "/admin/genres", icon: Tag },
          { title: "Emails", desc: "Resend studio", href: "/admin/emails", icon: Mail },
        ].map((action) => (
          <Link
            key={action.title}
            href={action.href}
            className="group bg-[#181818] hover:bg-[#242424] border border-white/[0.06] rounded-lg p-4 transition-colors flex flex-col justify-between gap-3"
          >
            <div className="flex items-center justify-between">
              <action.icon className="h-5 w-5 text-[#1ed760]" />
              <ArrowUpRight className="h-4 w-4 text-[#b3b3b3] group-hover:text-white transition-colors" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">{action.title}</p>
              <p className="text-xs text-[#b3b3b3] mt-0.5">{action.desc}</p>
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
