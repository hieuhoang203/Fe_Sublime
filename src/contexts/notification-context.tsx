"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { AXIOS_API, NotificationItem } from "@/api/api.service";
import { API_CONFIG } from "@/constant";
import {
  getFirebaseApp,
  requestFcmToken,
  subscribeForegroundFcm,
} from "@/lib/firebase";
import {
  Bell,
  CheckCircle2,
  XCircle,
  Heart,
  UserPlus,
  Music,
  Sparkles,
  Disc3,
  ListMusic,
  Megaphone,
  X,
} from "lucide-react";

interface NotificationContextType {
  notifications: NotificationItem[];
  unreadCount: number;
  unreadByRoute: Record<string, number>;
  unreadByType: Record<string, number>;
  loading: boolean;
  pushPermission: NotificationPermission | "unsupported";
  fcmToken: string | null;
  fcmReadyOnServer: boolean;
  refreshNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  markRouteAsRead: (route: string) => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  enableBrowserPush: () => Promise<boolean>;
}

export function resolveNotificationRoute(n: {
  type?: string;
  link?: string;
  sectionRoute?: string;
}): string {
  if (n.sectionRoute) return n.sectionRoute;
  switch (n.type) {
    case "ARTIST_REGISTERED":
      return "/admin/artists";
    case "SONG_SUBMITTED":
      return "/admin/songs";
    case "SONG_APPROVED":
    case "SONG_REJECTED":
    case "COLLAB_INVITED":
    case "COLLAB_ACCEPTED":
    case "COLLAB_DECLINED":
    case "SONG_MOMENT":
      return "/artist/songs";
    case "ALBUM_STATUS_UPDATED":
      return "/artist/albums";
    case "SONG_LIKED":
    case "ARTIST_FOLLOWED":
      return "/artist/analytics";
    case "ALBUM_PUBLISHED":
      return "/user/library";
    case "PLAYLIST_COLLAB_ADDED":
    case "PLAYLIST_COLLAB_REMOVED":
      return "/user/playlists";
    case "ARTIST_APPROVED":
      return "/artist";
    default:
      if (n.link?.startsWith("/user/playlist/")) return "/user/playlists";
      return n.link || "/";
  }
}

const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined
);

const FCM_TOKEN_STORAGE_KEY = "sublime_fcm_token";

const buildNotificationWsUrl = (accessToken: string) => {
  const base = API_CONFIG.BASE_URL.replace(/\/+$/, "");
  return `${base.replace(/^http/, "ws")}/ws/notifications?token=${encodeURIComponent(
    accessToken
  )}`;
};

function ToastIcon({ type }: { type: string }) {
  switch (type) {
    case "SONG_APPROVED":
    case "ARTIST_APPROVED":
    case "ACCOUNT_ACTIVATED":
    case "COLLAB_ACCEPTED":
      return <CheckCircle2 className="h-4 w-4 text-[#1ed760]" />;
    case "SONG_REJECTED":
    case "ACCOUNT_SUSPENDED":
    case "COLLAB_DECLINED":
      return <XCircle className="h-4 w-4 text-[#f15e6c]" />;
    case "SONG_LIKED":
      return <Heart className="h-4 w-4 text-pink-400 fill-pink-400" />;
    case "ARTIST_FOLLOWED":
    case "ARTIST_REGISTERED":
    case "COLLAB_INVITED":
      return <UserPlus className="h-4 w-4 text-sky-400" />;
    case "SONG_MOMENT":
    case "SONG_MOMENT_REPLY":
      return <Sparkles className="h-4 w-4 text-amber-400" />;
    case "ALBUM_PUBLISHED":
    case "ALBUM_STATUS_UPDATED":
      return <Disc3 className="h-4 w-4 text-purple-400" />;
    case "PLAYLIST_COLLAB_ADDED":
    case "PLAYLIST_COLLAB_REMOVED":
      return <ListMusic className="h-4 w-4 text-[#1ed760]" />;
    case "ADMIN_ANNOUNCEMENT":
      return <Megaphone className="h-4 w-4 text-[#1ed760]" />;
    default:
      return <Music className="h-4 w-4 text-[#1ed760]" />;
  }
}

export function NotificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, token } = useAuth();
  const router = useRouter();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadByRoute, setUnreadByRoute] = useState<Record<string, number>>({});
  const [unreadByType, setUnreadByType] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [pushPermission, setPushPermission] = useState<
    NotificationPermission | "unsupported"
  >("default");
  const [fcmToken, setFcmToken] = useState<string | null>(null);
  const [fcmReadyOnServer, setFcmReadyOnServer] = useState(false);
  const [toasts, setToasts] = useState<NotificationItem[]>([]);

  const seenIdsRef = useRef<Set<string>>(new Set());
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Initialize Firebase App (including Analytics) once on client
  useEffect(() => {
    getFirebaseApp();
    if (typeof window !== "undefined") {
      if (!("Notification" in window)) {
        setPushPermission("unsupported");
      } else {
        setPushPermission(Notification.permission);
      }
    }
  }, []);

  const pushIncomingNotification = useCallback((item: NotificationItem) => {
    if (!item?.id) return;
    if (seenIdsRef.current.has(item.id)) return;
    seenIdsRef.current.add(item.id);

    setNotifications((prev) => {
      if (prev.some((n) => n.id === item.id)) return prev;
      return [item, ...prev].slice(0, 50);
    });
    if (!item.isRead) {
      setUnreadCount((c) => c + 1);
      const routeKey = resolveNotificationRoute(item);
      const typeKey = item.type || "GENERAL";
      setUnreadByRoute((prev) => ({
        ...prev,
        [routeKey]: (prev[routeKey] || 0) + 1,
      }));
      setUnreadByType((prev) => ({
        ...prev,
        [typeKey]: (prev[typeKey] || 0) + 1,
      }));
    }

    // Show live floating toast
    setToasts((prev) => [item, ...prev].slice(0, 3));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== item.id));
    }, 5500);
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    setLoading(true);
    try {
      const res = await AXIOS_API.NOTIFICATION.getAll();
      if (res.result?.status && res.data) {
        const items = res.data.items || [];
        items.forEach((n) => seenIdsRef.current.add(n.id));
        setNotifications(items);
        setUnreadCount(res.data.unreadCount ?? 0);
        setUnreadByRoute(res.data.unreadByRoute || {});
        setUnreadByType(res.data.unreadByType || {});
        setFcmReadyOnServer(Boolean(res.data.fcmReady));
      }
    } catch {
      // Keep current state
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const registerCurrentDeviceToken = useCallback(
    async (promptPermission: boolean): Promise<boolean> => {
      if (!isAuthenticated) return false;
      const { token: deviceToken, permission } = await requestFcmToken(
        promptPermission
      );
      setPushPermission(permission);
      if (!deviceToken) return false;

      setFcmToken(deviceToken);
      if (typeof window !== "undefined") {
        localStorage.setItem(FCM_TOKEN_STORAGE_KEY, deviceToken);
      }
      try {
        const deviceInfo =
          typeof navigator !== "undefined"
            ? navigator.userAgent.slice(0, 120)
            : "Web";
        const res = await AXIOS_API.NOTIFICATION.registerFcmToken(
          deviceToken,
          deviceInfo
        );
        if (res.result?.status && res.data) {
          setFcmReadyOnServer(Boolean(res.data.fcmReady));
          return true;
        }
      } catch {
        // ignore network error
      }
      return false;
    },
    [isAuthenticated]
  );

  const enableBrowserPush = useCallback(async () => {
    return registerCurrentDeviceToken(true);
  }, [registerCurrentDeviceToken]);

  // Fetch notifications + silently sync FCM token when already granted
  useEffect(() => {
    if (!isAuthenticated) {
      // Unregister cached token if user logged out
      if (typeof window !== "undefined") {
        const savedFcm = localStorage.getItem(FCM_TOKEN_STORAGE_KEY);
        if (savedFcm) {
          localStorage.removeItem(FCM_TOKEN_STORAGE_KEY);
        }
      }
      seenIdsRef.current.clear();
      setNotifications([]);
      setUnreadCount(0);
      setUnreadByRoute({});
      setUnreadByType({});
      setFcmToken(null);
      return;
    }

    refreshNotifications();
    registerCurrentDeviceToken(false);
  }, [isAuthenticated, refreshNotifications, registerCurrentDeviceToken]);

  // Foreground Firebase FCM listener
  useEffect(() => {
    if (!isAuthenticated) return;
    let unsubscribe = () => {};
    subscribeForegroundFcm((payload) => {
      const data = payload.data || {};
      const notif: NotificationItem = {
        id: data.id || `fcm-${Date.now()}`,
        type: data.type || "GENERAL",
        title: payload.notification?.title || data.title || "Sublime",
        message: payload.notification?.body || data.message || "",
        link: data.link || "/",
        imageUrl: payload.notification?.image || data.imageUrl || null,
        isRead: false,
        createdDate: new Date().toISOString(),
      };
      pushIncomingNotification(notif);
    }).then((unsub) => {
      unsubscribe = unsub;
    });

    return () => unsubscribe();
  }, [isAuthenticated, pushIncomingNotification]);

  // Live WebSocket connection for instant in-app notifications
  useEffect(() => {
    if (!isAuthenticated || !token) return;
    let unmounted = false;

    const connect = () => {
      if (unmounted) return;
      const ws = new WebSocket(buildNotificationWsUrl(token));
      wsRef.current = ws;

      ws.onopen = () => {
        if (unmounted) {
          ws.close();
          return;
        }
        if (pingTimerRef.current) clearInterval(pingTimerRef.current);
        pingTimerRef.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: "PING" }));
          }
        }, 25000);
      };

      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.type === "NOTIFICATION" && payload.notification) {
            pushIncomingNotification(payload.notification);
          }
        } catch {
          // ignore malformed messages
        }
      };

      ws.onclose = () => {
        if (pingTimerRef.current) clearInterval(pingTimerRef.current);
        if (!unmounted) {
          reconnectTimerRef.current = setTimeout(connect, 4000);
        }
      };

      ws.onerror = () => {
        ws.close();
      };
    };

    connect();

    return () => {
      unmounted = true;
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      if (pingTimerRef.current) clearInterval(pingTimerRef.current);
      wsRef.current?.close();
    };
  }, [isAuthenticated, token, pushIncomingNotification]);

  const decrementCountsForItem = useCallback((target: NotificationItem) => {
    if (target.isRead) return;
    const routeKey = resolveNotificationRoute(target);
    const typeKey = target.type || "GENERAL";
    setUnreadCount((prev) => Math.max(0, prev - 1));
    setUnreadByRoute((prev) => {
      const nextVal = Math.max(0, (prev[routeKey] || 0) - 1);
      if (nextVal === 0) {
        const copy = { ...prev };
        delete copy[routeKey];
        return copy;
      }
      return { ...prev, [routeKey]: nextVal };
    });
    setUnreadByType((prev) => {
      const nextVal = Math.max(0, (prev[typeKey] || 0) - 1);
      if (nextVal === 0) {
        const copy = { ...prev };
        delete copy[typeKey];
        return copy;
      }
      return { ...prev, [typeKey]: nextVal };
    });
  }, []);

  const markAsRead = useCallback(
    async (id: string) => {
      setNotifications((prev) => {
        const target = prev.find((n) => n.id === id);
        if (target && !target.isRead) {
          decrementCountsForItem(target);
        }
        return prev.map((n) => (n.id === id ? { ...n, isRead: true } : n));
      });
      await AXIOS_API.NOTIFICATION.markAsRead(id).catch(() => {});
    },
    [decrementCountsForItem]
  );

  const markAllAsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    setUnreadByRoute({});
    setUnreadByType({});
    await AXIOS_API.NOTIFICATION.markAllAsRead().catch(() => {});
  }, []);

  const markRouteAsRead = useCallback(async (route: string) => {
    if (!route) return;
    setNotifications((prev) => {
      const next = prev.map((n) =>
        !n.isRead && resolveNotificationRoute(n) === route
          ? { ...n, isRead: true }
          : n
      );
      // Recompute exact counts from unread state
      const byRoute: Record<string, number> = {};
      const byType: Record<string, number> = {};
      let total = 0;
      for (const n of next) {
        if (!n.isRead) {
          total++;
          const r = resolveNotificationRoute(n);
          byRoute[r] = (byRoute[r] || 0) + 1;
          const t = n.type || "GENERAL";
          byType[t] = (byType[t] || 0) + 1;
        }
      }
      setUnreadCount(total);
      setUnreadByRoute(byRoute);
      setUnreadByType(byType);
      return next;
    });
    await AXIOS_API.NOTIFICATION.markRouteAsRead(route).catch(() => {});
  }, []);

  const deleteNotification = useCallback(
    async (id: string) => {
      setNotifications((prev) => {
        const target = prev.find((n) => n.id === id);
        if (target && !target.isRead) {
          decrementCountsForItem(target);
        }
        return prev.filter((n) => n.id !== id);
      });
      await AXIOS_API.NOTIFICATION.delete(id).catch(() => {});
    },
    [decrementCountsForItem]
  );

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        unreadByRoute,
        unreadByType,
        loading,
        pushPermission,
        fcmToken,
        fcmReadyOnServer,
        refreshNotifications,
        markAsRead,
        markAllAsRead,
        markRouteAsRead,
        deleteNotification,
        enableBrowserPush,
      }}
    >
      {children}

      {/* Floating Live Notification Toasts */}
      {toasts.length > 0 && (
        <div className="fixed top-16 right-3 sm:right-5 z-[100] flex flex-col gap-2.5 w-[calc(100vw-1.5rem)] max-w-sm pointer-events-none">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              onClick={() => {
                markAsRead(toast.id);
                setToasts((prev) => prev.filter((t) => t.id !== toast.id));
                if (toast.link) router.push(toast.link);
              }}
              className="pointer-events-auto cursor-pointer bg-[#1f1f1f]/95 backdrop-blur-md border border-white/15 hover:border-[#1ed760]/60 rounded-xl p-3.5 shadow-2xl flex items-start gap-3 transition-all animate-fade-in-up"
            >
              <div className="w-9 h-9 rounded-full bg-[#121212] border border-white/10 flex items-center justify-center shrink-0 overflow-hidden">
                {toast.imageUrl ? (
                  <img
                    src={toast.imageUrl}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ToastIcon type={toast.type} />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <Bell className="h-3 w-3 text-[#1ed760] shrink-0" />
                  <p className="text-xs font-bold text-white truncate">
                    {toast.title}
                  </p>
                </div>
                <p className="text-xs text-[#b3b3b3] line-clamp-2 mt-0.5 leading-snug">
                  {toast.message}
                </p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setToasts((prev) => prev.filter((t) => t.id !== toast.id));
                }}
                className="text-[#7a7a7a] hover:text-white shrink-0"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error(
      "useNotifications must be used within a NotificationProvider"
    );
  }
  return ctx;
}
