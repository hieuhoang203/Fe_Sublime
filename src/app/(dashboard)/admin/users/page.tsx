"use client";

import { useState, useEffect, useCallback } from "react";
import { AXIOS_API, AuthUser } from "@/api/api.service";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";
import { Pagination, usePagination } from "@/components/ui/pagination";
import { AccountDetailDrawer } from "@/components/admin/account-detail-drawer";
import {
  Search,
  UserCheck,
  UserX,
  Trash2,
  Loader2,
  Users,
  Mic2,
  Shield,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const getInitials = (u: AuthUser) => {
  const base = `${u.firstName || ""} ${u.lastName || ""}`.trim();
  if (!base) return u.email.slice(0, 2).toUpperCase();
  const parts = base.split(/\s+/);
  return parts.length === 1
    ? parts[0].slice(0, 2).toUpperCase()
    : (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export default function AdminUsers() {
  const { confirm, ConfirmDialog } = useConfirmDialog();
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [searchReady, setSearchReady] = useState(false);
  const [roleFilter, setRoleFilter] = useState<string>("ALL");
  const [selectedUser, setSelectedUser] = useState<AuthUser | null>(null);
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

  const fetchUsers = useCallback(async (q?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await AXIOS_API.ADMIN_USER.getAll({ q });
      if (res.result?.status && res.data) {
        setUsers(res.data);
      } else {
        setError(res.result?.responseMessage || "Failed to load users.");
      }
    } catch {
      setError("Cannot reach backend server to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!searchReady) return;
    const timer = setTimeout(() => {
      fetchUsers(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchUsers, search, searchReady]);

  const handleStatusChange = async (user: AuthUser, newStatus: 0 | 1 | 2) => {
    setError(null);
    const res = await AXIOS_API.ADMIN_USER.updateStatus(user.id, newStatus);
    if (res.result?.status && res.data) {
      setUsers((prev) => prev.map((u) => (u.id === user.id ? res.data! : u)));
      if (selectedUser?.id === user.id) {
        setSelectedUser(res.data);
      }
    } else {
      setError(res.result?.responseMessage || "Failed to update user status.");
    }
  };

  const handleDelete = async (user: AuthUser) => {
    await confirm({
      title: "Delete User",
      description: `Delete account "${user.email}"? This action cannot be undone.`,
      variant: "destructive",
      confirmText: "Delete",
      onConfirm: async () => {
        const res = await AXIOS_API.ADMIN_USER.delete(user.id);
        if (res.result?.status) {
          setUsers((prev) => prev.filter((u) => u.id !== user.id));
          if (selectedUser?.id === user.id) {
            setSelectedUser(null);
          }
        } else {
          setError(res.result?.responseMessage || "Failed to delete user.");
        }
      },
    });
  };

  const filtered = users.filter((u) => {
    return roleFilter === "ALL" || u.role === roleFilter;
  });

  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedUsers,
    setCurrentPage,
    setPageSize,
    resetPage,
  } = usePagination(filtered, 10);

  useEffect(() => {
    resetPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleFilter, search]);

  const roleCounts: Record<string, number> = {
    ALL: users.length,
    USER: users.filter((u) => u.role === "USER").length,
    ARTIST: users.filter((u) => u.role === "ARTIST").length,
    ADMIN: users.filter((u) => u.role === "ADMIN").length,
  };

  const statusBadge = (status: number) => {
    if (status === 1)
      return (
        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#1ed760]/15 text-[#1ed760]">
          Active
        </span>
      );
    if (status === 0)
      return (
        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400">
          Pending
        </span>
      );
    return (
      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#f15e6c]/15 text-[#f15e6c]">
        Suspended
      </span>
    );
  };

  const roleBadge = (role: AuthUser["role"]) => {
    if (role === "ARTIST") {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#1ed760]/12 text-[#1ed760]">
          <Mic2 className="h-3 w-3" />
          ARTIST
        </span>
      );
    }
    if (role === "ADMIN") {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300">
          <Shield className="h-3 w-3" />
          ADMIN
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/[0.08] text-white/85">
        USER
      </span>
    );
  };

  return (
    <div className="px-4 sm:px-6 py-5 sm:py-6 space-y-5 sm:space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#1ed760]">
          Admin Studio
        </span>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-0.5">
          Users ({users.length})
        </h1>
        <p className="text-xs text-[#b3b3b3] mt-1">
          Click any account row to inspect full profile details and activity.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {["ALL", "USER", "ARTIST", "ADMIN"].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors",
                roleFilter === r
                  ? "bg-white text-black"
                  : "bg-[#232323] text-white hover:bg-[#2a2a2a]"
              )}
            >
              {r} ({roleCounts[r] ?? 0})
            </button>
          ))}
        </div>

        <div className="relative flex items-center bg-[#242424] rounded-full h-10 px-4 w-full sm:w-72">
          <Search className="h-4 w-4 text-[#b3b3b3] mr-2.5 shrink-0" />
          <input
            type="text"
            placeholder="Search by name or email..."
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
          <span>Loading users...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-[#181818] border border-white/[0.06] rounded-lg">
          <Users className="h-10 w-10 text-[#b3b3b3] mx-auto mb-3" />
          <p className="text-white font-bold">No users found</p>
        </div>
      ) : (
        <div className="bg-[#181818] border border-white/[0.06] rounded-lg overflow-hidden">
          <div className="hidden md:grid md:grid-cols-[1.8fr_1.4fr_100px_110px_135px] gap-4 px-5 py-3 border-b border-white/10 text-xs font-bold uppercase tracking-wider text-[#b3b3b3]">
            <span>Account</span>
            <span>Email</span>
            <span>Role</span>
            <span>Status</span>
            <span className="text-right">Actions</span>
          </div>

          <div className="divide-y divide-white/[0.05]">
            {paginatedUsers.map((user) => {
              const hasAvatar = Boolean(user.avatar) && !brokenAvatars[user.id];
              return (
                <div
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className="flex flex-col gap-3 md:grid md:grid-cols-[1.8fr_1.4fr_100px_110px_135px] md:items-center md:gap-4 px-4 sm:px-5 py-3.5 hover:bg-white/[0.05] transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {hasAvatar ? (
                      <img
                        src={user.avatar!}
                        alt={`${user.firstName} ${user.lastName}`}
                        onError={() =>
                          setBrokenAvatars((prev) => ({ ...prev, [user.id]: true }))
                        }
                        className="w-10 h-10 rounded-full object-cover ring-1 ring-white/15 shrink-0"
                      />
                    ) : (
                      <div
                        className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center text-xs font-black text-white shrink-0 ring-1 ring-white/10",
                          user.role === "ARTIST"
                            ? "bg-gradient-to-br from-[#1db954] to-[#064e3b]"
                            : user.role === "ADMIN"
                            ? "bg-gradient-to-br from-violet-500 to-purple-900"
                            : "bg-gradient-to-br from-sky-500 to-indigo-800"
                        )}
                      >
                        {getInitials(user)}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white group-hover:text-[#1ed760] transition-colors truncate">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="text-xs text-[#b3b3b3] truncate">
                        {user.role === "ARTIST"
                          ? `${user.stageName ? `${user.stageName} • ` : ""}${user.totalSongs ?? 0} songs`
                          : `${user.likedCount ?? 0} liked • ${user.playlistCount ?? 0} playlists`}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs sm:text-sm text-[#b3b3b3] truncate">
                    {user.email}
                  </span>

                  <div className="flex items-center justify-between md:contents">
                    <div className="flex items-center gap-2 md:contents">
                      <div>{roleBadge(user.role)}</div>
                      <div>{statusBadge(user.status)}</div>
                    </div>

                    <div
                      className="flex items-center justify-end gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {user.status !== 1 && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(user, 1)}
                          title="Approve / Activate"
                          className="p-1.5 rounded-md text-[#1ed760] hover:bg-[#1ed760]/15 transition-colors"
                        >
                          <UserCheck className="h-4 w-4" />
                        </button>
                      )}
                      {user.status !== 2 && user.role !== "ADMIN" && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(user, 2)}
                          title="Suspend"
                          className="p-1.5 rounded-md text-amber-400 hover:bg-amber-500/15 transition-colors"
                        >
                          <UserX className="h-4 w-4" />
                        </button>
                      )}
                      {user.role !== "ADMIN" && (
                        <button
                          type="button"
                          onClick={() => handleDelete(user)}
                          title="Delete"
                          className="p-1.5 rounded-md text-[#b3b3b3] hover:text-[#f15e6c] hover:bg-[#f15e6c]/15 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedUser(user)}
                        title="View details"
                        className="p-1.5 rounded-md text-[#727272] group-hover:text-white transition-colors"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalItems={filtered.length}
          pageSize={pageSize}
          pageSizeOptions={[10, 20, 50]}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
          itemLabel="users"
        />
      )}

      <AccountDetailDrawer
        userId={selectedUser?.id || null}
        initialUser={selectedUser}
        onClose={() => setSelectedUser(null)}
        onStatusChange={handleStatusChange}
        onDelete={handleDelete}
      />

      {ConfirmDialog}
    </div>
  );
}
