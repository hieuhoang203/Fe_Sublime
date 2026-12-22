"use client";

import { useState, useEffect, useCallback } from "react";
import { AXIOS_API, AuthUser } from "@/api/api.service";
import { useConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Search,
  UserCheck,
  UserX,
  Trash2,
  Loader2,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdminUsers() {
  const { confirm, ConfirmDialog } = useConfirmDialog();
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await AXIOS_API.ADMIN_USER.getAll();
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
    fetchUsers();
  }, [fetchUsers]);

  const handleStatusChange = async (user: AuthUser, newStatus: 0 | 1 | 2) => {
    setError(null);
    const res = await AXIOS_API.ADMIN_USER.updateStatus(user.id, newStatus);
    if (res.result?.status && res.data) {
      setUsers((prev) => prev.map((u) => (u.id === user.id ? res.data! : u)));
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
        } else {
          setError(res.result?.responseMessage || "Failed to delete user.");
        }
      },
    });
  };

  const filtered = users.filter((u) => {
    const fullName = `${u.firstName} ${u.lastName} ${u.stageName || ""}`.toLowerCase();
    const matchesSearch =
      fullName.includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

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

  return (
    <div className="px-6 py-6 space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#1ed760]">
          Admin Studio
        </span>
        <h1 className="text-3xl font-black tracking-tight text-white mt-0.5">
          Users ({users.length})
        </h1>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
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
              {r}
            </button>
          ))}
        </div>

        <div className="relative flex items-center bg-[#242424] rounded-full h-10 px-4 w-72">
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
          <div className="grid grid-cols-[1.6fr_1.4fr_90px_100px_130px] gap-4 px-5 py-3 border-b border-white/10 text-xs font-bold uppercase tracking-wider text-[#b3b3b3]">
            <span>User</span>
            <span>Email</span>
            <span>Role</span>
            <span>Status</span>
            <span className="text-right">Actions</span>
          </div>

          <div className="divide-y divide-white/[0.05]">
            {filtered.map((user) => (
              <div
                key={user.id}
                className="grid grid-cols-[1.6fr_1.4fr_90px_100px_130px] items-center gap-4 px-5 py-3.5 hover:bg-white/[0.04] transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">
                    {user.firstName} {user.lastName}
                  </p>
                  {user.stageName && (
                    <p className="text-xs text-[#1ed760] truncate">
                      Stage: {user.stageName}
                    </p>
                  )}
                </div>

                <span className="text-sm text-[#b3b3b3] truncate">
                  {user.email}
                </span>

                <span className="text-xs font-bold text-white/90">
                  {user.role}
                </span>

                <div>{statusBadge(user.status)}</div>

                <div className="flex items-center justify-end gap-1.5">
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
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {ConfirmDialog}
    </div>
  );
}
