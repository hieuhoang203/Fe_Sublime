"use client";

import Link from "next/link";
import {
  BarChart3,
  Users,
  Music,
  Album,
  TrendingUp,
  Clock,
  Mic2,
  Tag,
  ArrowUpRight,
} from "lucide-react";

export default function AdminDashboard() {
  const stats = [
    { title: "Total Users", value: "12,543", change: "+12% this month", icon: Users },
    { title: "Total Artists", value: "1,234", change: "+8% this month", icon: Mic2 },
    { title: "Total Songs", value: "45,678", change: "+15% this month", icon: Music },
    { title: "Total Albums", value: "3,456", change: "+5% this month", icon: Album },
  ];

  const recentActivities = [
    { id: 1, action: "New artist registered", user: "John Doe", time: "2m ago", status: "Pending" },
    { id: 2, action: "Song submitted for review", user: "Jane Smith", time: "5m ago", status: "Pending" },
    { id: 3, action: "Album published", user: "Mike Johnson", time: "10m ago", status: "Approved" },
    { id: 4, action: "Content report received", user: "Sarah Wilson", time: "15m ago", status: "Review" },
  ];

  const growthBars = [42, 58, 52, 71, 66, 84, 92];

  return (
    <div className="min-h-full bg-gradient-to-b from-[#1e2d4a]/50 via-[#121212] to-[#121212] bg-[length:100%_280px] bg-no-repeat px-6 py-6 space-y-8">
      {/* Header */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#1ed760]">
          Admin Studio
        </span>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white mt-1">
          Platform Overview
        </h1>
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

      {/* Growth Visual + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <section className="lg:col-span-3 bg-[#181818] border border-white/[0.06] rounded-lg p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-white">User Growth</h2>
              <p className="text-xs text-[#b3b3b3]">Active signups over last 7 days</p>
            </div>
            <BarChart3 className="h-5 w-5 text-[#1ed760]" />
          </div>

          <div className="h-52 flex items-end gap-3 pt-4">
            {growthBars.map((val, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div
                  className="w-full rounded-t-md bg-[#1ed760]/80 hover:bg-[#1ed760] transition-colors"
                  style={{ height: `${val}%` }}
                />
                <span className="text-[11px] text-[#b3b3b3]">D{idx + 1}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-2 bg-[#181818] border border-white/[0.06] rounded-lg p-5 space-y-4">
          <h2 className="text-lg font-bold text-white">Recent Activity</h2>
          <div className="space-y-2">
            {recentActivities.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 p-3 rounded-md bg-white/[0.03] hover:bg-white/[0.07] transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {item.action}
                  </p>
                  <p className="text-xs text-[#b3b3b3] truncate">{item.user}</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-[#b3b3b3] shrink-0">
                  <Clock className="h-3 w-3" />
                  <span>{item.time}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Quick Admin Modules */}
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 pb-4">
        {[
          { title: "Users", desc: "Accounts & status", href: "/admin/users", icon: Users },
          { title: "Artists", desc: "Approve creators", href: "/admin/artists", icon: Mic2 },
          { title: "Songs", desc: "Moderate tracks", href: "/admin/songs", icon: Music },
          { title: "Albums", desc: "Manage releases", href: "/admin/albums", icon: Album },
          { title: "Genres", desc: "Music categories", href: "/admin/genres", icon: Tag },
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
