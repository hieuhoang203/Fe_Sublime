"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useNotifications } from "@/contexts/notification-context";
import { NotificationItem } from "@/api/api.service";
import { cn } from "@/lib/utils";
import {
  Bell,
  BellRing,
  CheckCheck,
  CheckCircle2,
  XCircle,
  Heart,
  UserPlus,
  Music,
  Sparkles,
  Disc3,
  ListMusic,
  Megaphone,
  Trash2,
  Loader2,
} from "lucide-react";

function formatRelativeTime(dateStr?: string): string {
  if (!dateStr) return "just now";
  const ts = new Date(dateStr).getTime();
  if (Number.isNaN(ts)) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return "just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return new Date(ts).toLocaleDateString();
}

function NotificationTypeBadge({ type }: { type: string }) {
  switch (type) {
    case "SONG_APPROVED":
    case "ARTIST_APPROVED":
    case "ACCOUNT_ACTIVATED":
    case "COLLAB_ACCEPTED":
      return (
        <span className="w-4 h-4 rounded-full bg-[#1ed760] text-black flex items-center justify-center">
          <CheckCircle2 className="h-3 w-3" />
        </span>
      );
    case "SONG_REJECTED":
    case "ACCOUNT_SUSPENDED":
    case "COLLAB_DECLINED":
      return (
        <span className="w-4 h-4 rounded-full bg-[#f15e6c] text-white flex items-center justify-center">
          <XCircle className="h-3 w-3" />
        </span>
      );
    case "SONG_LIKED":
      return (
        <span className="w-4 h-4 rounded-full bg-pink-500 text-white flex items-center justify-center">
          <Heart className="h-2.5 w-2.5 fill-current" />
        </span>
      );
    case "ARTIST_FOLLOWED":
    case "ARTIST_REGISTERED":
    case "COLLAB_INVITED":
      return (
        <span className="w-4 h-4 rounded-full bg-sky-500 text-white flex items-center justify-center">
          <UserPlus className="h-2.5 w-2.5" />
        </span>
      );
    case "SONG_MOMENT":
    case "SONG_MOMENT_REPLY":
      return (
        <span className="w-4 h-4 rounded-full bg-amber-500 text-black flex items-center justify-center">
          <Sparkles className="h-2.5 w-2.5" />
        </span>
      );
    case "ALBUM_PUBLISHED":
    case "ALBUM_STATUS_UPDATED":
      return (
        <span className="w-4 h-4 rounded-full bg-purple-500 text-white flex items-center justify-center">
          <Disc3 className="h-2.5 w-2.5" />
        </span>
      );
    case "PLAYLIST_COLLAB_ADDED":
    case "PLAYLIST_COLLAB_REMOVED":
      return (
        <span className="w-4 h-4 rounded-full bg-emerald-500 text-black flex items-center justify-center">
          <ListMusic className="h-2.5 w-2.5" />
        </span>
      );
    case "ADMIN_ANNOUNCEMENT":
      return (
        <span className="w-4 h-4 rounded-full bg-[#1ed760] text-black flex items-center justify-center">
          <Megaphone className="h-2.5 w-2.5" />
        </span>
      );
    default:
      return (
        <span className="w-4 h-4 rounded-full bg-[#1ed760] text-black flex items-center justify-center">
          <Music className="h-2.5 w-2.5" />
        </span>
      );
  }
}

const NOTIFICATION_CATEGORIES: Array<{
  id: string;
  label: string;
  types?: string[];
}> = [
  { id: "all", label: "All" },
  {
    id: "songs",
    label: "Songs",
    types: ["SONG_SUBMITTED", "SONG_APPROVED", "SONG_REJECTED", "NEW_RELEASE"],
  },
  {
    id: "collabs",
    label: "Collabs",
    types: ["COLLAB_INVITED", "COLLAB_ACCEPTED", "COLLAB_DECLINED"],
  },
  {
    id: "social",
    label: "Social",
    types: ["SONG_LIKED", "ARTIST_FOLLOWED", "SONG_MOMENT", "SONG_MOMENT_REPLY"],
  },
  {
    id: "collections",
    label: "Collections",
    types: [
      "PLAYLIST_COLLAB_ADDED",
      "PLAYLIST_COLLAB_REMOVED",
      "ALBUM_PUBLISHED",
      "ALBUM_STATUS_UPDATED",
    ],
  },
  {
    id: "system",
    label: "Account",
    types: [
      "ARTIST_REGISTERED",
      "ARTIST_APPROVED",
      "ACCOUNT_ACTIVATED",
      "ACCOUNT_SUSPENDED",
      "ADMIN_ANNOUNCEMENT",
    ],
  },
];

export function NotificationBell() {
  const router = useRouter();
  const {
    notifications,
    unreadCount,
    unreadByType,
    loading,
    pushPermission,
    fcmToken,
    refreshNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    enableBrowserPush,
  } = useNotifications();

  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<string>("all");
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [enablingPush, setEnablingPush] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) {
      refreshNotifications();
    }
  };

  const handleItemClick = async (item: NotificationItem) => {
    if (!item.isRead) {
      await markAsRead(item.id);
    }
    setOpen(false);
    if (item.link) {
      if (item.link.startsWith("http")) {
        window.open(item.link, "_blank", "noopener,noreferrer");
      } else {
        router.push(item.link);
      }
    }
  };

  const handleEnablePush = async () => {
    setEnablingPush(true);
    try {
      await enableBrowserPush();
    } finally {
      setEnablingPush(false);
    }
  };

  const getCategoryUnread = (catId: string, types?: string[]) => {
    if (catId === "all") return unreadCount;
    if (!types) return 0;
    return types.reduce((sum, t) => sum + (unreadByType[t] || 0), 0);
  };

  const activeCategoryDef = NOTIFICATION_CATEGORIES.find(
    (c) => c.id === category
  );

  const visibleItems = notifications.filter((n) => {
    if (onlyUnread && n.isRead) return false;
    if (activeCategoryDef?.types) {
      return activeCategoryDef.types.includes(n.type);
    }
    return true;
  });

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={handleToggle}
        aria-label="Notifications"
        title="Notifications"
        className={cn(
          "relative w-9 h-9 rounded-full flex items-center justify-center transition-all",
          open
            ? "bg-[#282828] text-white"
            : "text-[#b3b3b3] hover:text-white hover:bg-[#1f1f1f]"
        )}
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1ed760] text-black text-[10px] font-black flex items-center justify-center shadow ring-2 ring-black">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed sm:absolute right-2 sm:right-0 top-14 sm:top-auto sm:mt-2 w-[calc(100vw-1rem)] sm:w-[390px] max-h-[75dvh] bg-[#181818] border border-white/10 rounded-xl shadow-2xl flex flex-col overflow-hidden z-50">
          {/* Header */}
          <div className="px-4 py-3.5 border-b border-white/[0.08] space-y-2.5 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-extrabold text-white">
                  Notifications
                </h3>
                {unreadCount > 0 && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#1ed760]/15 text-[#1ed760]">
                    {unreadCount} new
                  </span>
                )}
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="text-xs font-semibold text-[#b3b3b3] hover:text-[#1ed760] flex items-center gap-1 transition-colors"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              )}
            </div>

            {/* Category Filter Pills with Exact Per-Category Unread Counts */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {NOTIFICATION_CATEGORIES.map((cat) => {
                const catUnread = getCategoryUnread(cat.id, cat.types);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={cn(
                      "px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors flex items-center gap-1.5 shrink-0",
                      category === cat.id
                        ? "bg-white text-black"
                        : "bg-[#242424] text-[#b3b3b3] hover:text-white"
                    )}
                  >
                    <span>{cat.label}</span>
                    {catUnread > 0 && (
                      <span
                        className={cn(
                          "min-w-[16px] h-4 px-1 rounded-full text-[10px] font-black flex items-center justify-center",
                          category === cat.id
                            ? "bg-black text-[#1ed760]"
                            : "bg-[#1ed760] text-black"
                        )}
                      >
                        {catUnread}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Unread Toggle + Firebase Push Status */}
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => setOnlyUnread((p) => !p)}
                className={cn(
                  "text-[11px] font-semibold transition-colors",
                  onlyUnread ? "text-[#1ed760]" : "text-[#8a8a8a] hover:text-white"
                )}
              >
                {onlyUnread ? "Showing unread only" : "Filter: Unread only"}
              </button>

              {pushPermission !== "unsupported" && (
                <>
                  {pushPermission === "granted" && fcmToken ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1ed760]">
                      <BellRing className="h-3 w-3" />
                      Push Active
                    </span>
                  ) : pushPermission === "denied" ? (
                    <span className="text-[11px] text-[#7a7a7a]">
                      Push blocked
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={enablingPush}
                      onClick={handleEnablePush}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1ed760]/15 hover:bg-[#1ed760]/25 text-[#1ed760] text-[11px] font-bold transition-colors"
                    >
                      {enablingPush ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <BellRing className="h-3 w-3" />
                      )}
                      Enable Push
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Notification List */}
          <div className="flex-1 overflow-y-auto divide-y divide-white/[0.05]">
            {loading && notifications.length === 0 ? (
              <div className="flex items-center justify-center py-12 text-[#b3b3b3] gap-2 text-xs">
                <Loader2 className="h-4 w-4 animate-spin text-[#1ed760]" />
                <span>Loading notifications...</span>
              </div>
            ) : visibleItems.length === 0 ? (
              <div className="py-12 px-6 text-center space-y-2">
                <Bell className="h-8 w-8 text-[#555] mx-auto" />
                <p className="text-sm font-bold text-white">
                  {onlyUnread
                    ? "You're all caught up!"
                    : "No notifications in this section"}
                </p>
                <p className="text-xs text-[#8a8a8a]">
                  Track approvals, likes, follows, song moments, and playlist
                  updates will appear here in real time.
                </p>
              </div>
            ) : (
              visibleItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  className={cn(
                    "group px-4 py-3 flex items-start gap-3 cursor-pointer transition-colors hover:bg-white/[0.06]",
                    !item.isRead && "bg-[#1ed760]/[0.05]"
                  )}
                >
                  {/* Avatar / Cover with event type badge */}
                  <div className="relative shrink-0 mt-0.5">
                    <div className="w-10 h-10 rounded-full bg-[#282828] overflow-hidden flex items-center justify-center">
                      {item.imageUrl || item.actorAvatar ? (
                        <img
                          src={item.imageUrl || item.actorAvatar || ""}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-xs font-extrabold text-[#1ed760]">
                          {(item.actorName || "S").slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="absolute -bottom-0.5 -right-0.5 ring-2 ring-[#181818] rounded-full">
                      <NotificationTypeBadge type={item.type} />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={cn(
                          "text-xs leading-snug",
                          item.isRead
                            ? "font-semibold text-[#e5e5e5]"
                            : "font-bold text-white"
                        )}
                      >
                        {item.title}
                      </p>
                      <span className="text-[10px] text-[#8a8a8a] whitespace-nowrap shrink-0">
                        {formatRelativeTime(item.createdDate)}
                      </span>
                    </div>
                    <p className="text-xs text-[#b3b3b3] line-clamp-2 mt-0.5 leading-snug">
                      {item.message}
                    </p>
                  </div>

                  {/* Unread Dot + Delete */}
                  <div className="flex flex-col items-center gap-2 shrink-0 pt-1">
                    {!item.isRead && (
                      <span className="w-2 h-2 rounded-full bg-[#1ed760]" />
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNotification(item.id);
                      }}
                      title="Delete notification"
                      className="opacity-0 group-hover:opacity-100 text-[#7a7a7a] hover:text-[#f15e6c] transition-opacity"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
