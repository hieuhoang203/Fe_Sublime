"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useMusicPlayer } from "@/contexts/music-player-context";
import { useAuth } from "@/contexts/auth-context";
import { AXIOS_API, SongItem } from "@/api/api.service";
import { API_CONFIG } from "@/constant";
import { Button } from "@/components/ui/button";
import {
  Radio,
  Users,
  Send,
  ThumbsUp,
  Play,
  Copy,
  Check,
  Music,
  Plus,
  Wifi,
  WifiOff,
  Loader2,
  DoorOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface JamMessage {
  id: string;
  sender: string;
  userId?: string;
  avatar?: string | null;
  text: string;
  timestamp: number;
}

interface JamListener {
  userId: string;
  sender: string;
  avatar?: string | null;
}

interface JamSong {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  audioUrl?: string;
  coverUrl?: string;
  startedBy?: string;
}

interface QueueVoteItem extends JamSong {
  votes: number;
  voterIds: string[];
}

interface FloatingReaction {
  id: string;
  emoji: string;
  sender: string;
}

const buildWsUrl = () => {
  const base = API_CONFIG.BASE_URL.replace(/\/+$/, "");
  return `${base.replace(/^http/, "ws")}/ws/jam`;
};

const formatClock = (ts: number) => {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return "now";
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

function LiveJamRoomInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const { currentSong: localCurrentSong, playSong } = useMusicPlayer();

  const initialRoom = (searchParams.get("room") || "SUB-8492")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "") || "SUB-8492";

  const [roomCode, setRoomCode] = useState(initialRoom);
  const [joinInput, setJoinInput] = useState(initialRoom);
  const [copied, setCopied] = useState(false);

  const [wsStatus, setWsStatus] = useState<"connecting" | "connected" | "reconnecting">("connecting");
  const [listenerCount, setListenerCount] = useState(1);
  const [listeners, setListeners] = useState<JamListener[]>([]);
  const [roomSong, setRoomSong] = useState<JamSong | null>(null);
  const [messages, setMessages] = useState<JamMessage[]>([]);
  const [voteQueue, setVoteQueue] = useState<QueueVoteItem[]>([]);
  const [floatingReactions, setFloatingReactions] = useState<FloatingReaction[]>([]);
  const [chatInput, setChatInput] = useState("");

  // Real catalog songs for adding to Jam Queue or playing in room
  const [catalogSongs, setCatalogSongs] = useState<SongItem[]>([]);
  const [showCatalogPicker, setShowCatalogPicker] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState("");

  const wsRef = useRef<WebSocket | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Stable client ID for guests + logged-in users
  const clientIdentity = useMemo(() => {
    if (user) {
      const name = user.stageName || `${user.firstName} ${user.lastName}`.trim() || user.email;
      return { userId: user.id, sender: name, avatar: user.avatar || null };
    }
    const guestId =
      typeof window !== "undefined"
        ? sessionStorage.getItem("sublime_jam_guest_id") ||
          (() => {
            const id = `guest-${Math.floor(1000 + Math.random() * 9000)}`;
            sessionStorage.setItem("sublime_jam_guest_id", id);
            return id;
          })()
        : "guest";
    return {
      userId: guestId,
      sender: `Guest #${guestId.slice(-4)}`,
      avatar: null,
    };
  }, [user]);

  // Load real published songs from backend
  useEffect(() => {
    AXIOS_API.SONG.getPublicApproved()
      .then((res) => {
        if (res.result?.status && res.data) {
          setCatalogSongs(res.data);
        }
      })
      .catch(() => {});
  }, []);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const sendWs = (payload: Record<string, unknown>) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    }
  };

  // WebSocket lifecycle with heartbeat + auto-reconnect
  useEffect(() => {
    let unmounted = false;

    const connect = () => {
      if (unmounted) return;
      setWsStatus((prev) => (prev === "connected" ? "reconnecting" : "connecting"));

      const ws = new WebSocket(buildWsUrl());
      wsRef.current = ws;

      ws.onopen = () => {
        if (unmounted) {
          ws.close();
          return;
        }
        setWsStatus("connected");
        ws.send(
          JSON.stringify({
            type: "JOIN",
            roomCode,
            userId: clientIdentity.userId,
            sender: clientIdentity.sender,
            avatar: clientIdentity.avatar,
          })
        );

        if (pingTimerRef.current) clearInterval(pingTimerRef.current);
        pingTimerRef.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: "PING" }));
          }
        }, 25000);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          switch (data.type) {
            case "ROOM_STATE":
              setListenerCount(data.listenerCount ?? 1);
              setListeners(Array.isArray(data.listeners) ? data.listeners : []);
              setMessages(Array.isArray(data.messages) ? data.messages : []);
              setVoteQueue(Array.isArray(data.queue) ? data.queue : []);
              if (data.currentSong) {
                setRoomSong(data.currentSong);
              } else {
                setRoomSong(null);
              }
              break;
            case "PRESENCE":
              setListenerCount(data.listenerCount ?? 1);
              setListeners(Array.isArray(data.listeners) ? data.listeners : []);
              break;
            case "CHAT":
              if (data.message) {
                setMessages((prev) => [...prev, data.message].slice(-60));
              }
              break;
            case "REACTION":
              if (data.emoji) {
                const reaction: FloatingReaction = {
                  id: data.id || String(Date.now() + Math.random()),
                  emoji: data.emoji,
                  sender: data.sender || "Listener",
                };
                setFloatingReactions((prev) => [...prev.slice(-12), reaction]);
                setTimeout(() => {
                  setFloatingReactions((prev) =>
                    prev.filter((r) => r.id !== reaction.id)
                  );
                }, 1800);
              }
              break;
            case "SONG_SYNC":
              if (data.song) {
                setRoomSong(data.song);
                playSong({
                  id: data.song.id,
                  title: data.song.title,
                  artist: data.song.artist,
                  album: data.song.album || "Jam Room",
                  duration: data.song.duration || 180,
                  audioUrl: data.song.audioUrl,
                  coverUrl: data.song.coverUrl,
                });
              }
              if (Array.isArray(data.queue)) {
                setVoteQueue(data.queue);
              }
              break;
            case "QUEUE_UPDATE":
              if (Array.isArray(data.queue)) {
                setVoteQueue(data.queue);
              }
              break;
            default:
              break;
          }
        } catch {
          // ignore malformed messages
        }
      };

      ws.onclose = () => {
        if (pingTimerRef.current) clearInterval(pingTimerRef.current);
        if (!unmounted) {
          setWsStatus("reconnecting");
          reconnectTimerRef.current = setTimeout(connect, 2500);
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
  }, [roomCode, clientIdentity, playSong]);

  const switchRoom = (rawCode: string) => {
    const cleaned = rawCode
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, "");
    if (!cleaned || cleaned === roomCode) return;
    setRoomCode(cleaned);
    setJoinInput(cleaned);
    router.replace(`/user/jam?room=${encodeURIComponent(cleaned)}`);
  };

  const handleCopyInvite = async () => {
    try {
      const inviteUrl =
        typeof window !== "undefined"
          ? `${window.location.origin}/user/jam?room=${encodeURIComponent(roomCode)}`
          : roomCode;
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const triggerReaction = (emoji: string) => {
    sendWs({ type: "REACTION", emoji });
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendWs({ type: "CHAT", text: chatInput.trim() });
    setChatInput("");
  };

  const toJamSong = (s: SongItem): JamSong => ({
    id: s.id,
    title: s.name,
    artist: s.artistName,
    album: s.albumName || s.genreName || "Single",
    duration: s.duration || 180,
    audioUrl: s.audio,
    coverUrl: s.avatar || "",
  });

  const handlePlayInRoom = (song: JamSong) => {
    sendWs({ type: "PLAY_SONG", song });
  };

  const handleAddToQueue = (song: SongItem) => {
    sendWs({ type: "ADD_QUEUE", song: toJamSong(song) });
    setShowCatalogPicker(false);
    setCatalogSearch("");
  };

  const handleVote = (songId: string) => {
    sendWs({ type: "VOTE_QUEUE", songId });
  };

  const activeStageSong = roomSong || (localCurrentSong ? {
    id: localCurrentSong.id,
    title: localCurrentSong.title,
    artist: localCurrentSong.artist,
    album: localCurrentSong.album,
    duration: localCurrentSong.duration,
    audioUrl: localCurrentSong.audioUrl,
    coverUrl: localCurrentSong.coverUrl,
  } : null);

  const filteredCatalog = catalogSongs.filter((s) =>
    `${s.name} ${s.artistName} ${s.genreName || ""}`
      .toLowerCase()
      .includes(catalogSearch.toLowerCase())
  );

  return (
    <div className="min-h-full bg-gradient-to-b from-[#064e3b]/60 via-[#121212] to-[#121212] bg-[length:100%_300px] bg-no-repeat px-4 sm:px-6 py-5 sm:py-6 space-y-6">
      {/* Room Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1ed760] flex items-center gap-1.5">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              Live WebSocket Listening Room
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full",
                wsStatus === "connected"
                  ? "bg-[#1ed760]/15 text-[#1ed760]"
                  : "bg-amber-500/15 text-amber-400"
              )}
            >
              {wsStatus === "connected" ? (
                <>
                  <Wifi className="h-3 w-3" />
                  Live
                </>
              ) : (
                <>
                  <WifiOff className="h-3 w-3" />
                  {wsStatus === "reconnecting" ? "Reconnecting..." : "Connecting..."}
                </>
              )}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1">
            Sublime Jam Session
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Live Presence Count */}
          <div className="flex items-center gap-2 bg-[#181818] border border-white/10 rounded-full px-3.5 h-10 text-xs">
            <Users className="h-4 w-4 text-[#1ed760]" />
            <span className="font-bold text-white">
              {listenerCount} {listenerCount === 1 ? "listener" : "listeners"}
            </span>
            {listeners.length > 0 && (
              <div className="hidden sm:flex -space-x-1.5 ml-1">
                {listeners.slice(0, 4).map((l, idx) =>
                  l.avatar ? (
                    <img
                      key={`${l.userId}-${idx}`}
                      src={l.avatar}
                      alt={l.sender}
                      title={l.sender}
                      className="w-5 h-5 rounded-full object-cover ring-1 ring-[#121212]"
                    />
                  ) : (
                    <div
                      key={`${l.userId}-${idx}`}
                      title={l.sender}
                      className="w-5 h-5 rounded-full bg-[#1ed760] text-black text-[9px] font-black flex items-center justify-center ring-1 ring-[#121212]"
                    >
                      {l.sender.slice(0, 1).toUpperCase()}
                    </div>
                  )
                )}
              </div>
            )}
          </div>

          {/* Join Room Code Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              switchRoom(joinInput);
            }}
            className="flex items-center bg-[#181818] border border-white/10 rounded-full h-10 pl-3 pr-1 gap-1.5"
          >
            <DoorOpen className="h-3.5 w-3.5 text-[#b3b3b3] shrink-0" />
            <input
              type="text"
              value={joinInput}
              onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
              placeholder="Room code"
              className="w-24 bg-transparent text-xs font-bold text-white uppercase focus:outline-none"
            />
            <button
              type="submit"
              className="px-2.5 h-8 rounded-full bg-[#282828] hover:bg-white hover:text-black text-[11px] font-bold text-white transition-colors"
            >
              Join
            </button>
          </form>

          <button
            type="button"
            onClick={handleCopyInvite}
            className="flex items-center gap-1.5 bg-[#242424] hover:bg-[#2a2a2a] rounded-full px-3.5 h-10 text-xs font-bold text-white transition-colors"
          >
            <span>{copied ? "Copied link!" : "Invite"}</span>
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#1ed760]" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[#b3b3b3]" />
            )}
          </button>

          <Button
            variant="spotifySecondary"
            size="sm"
            onClick={() =>
              switchRoom(`SUB-${Math.floor(1000 + Math.random() * 9000)}`)
            }
          >
            New Room
          </Button>
        </div>
      </div>

      {/* Main Split: Stage + Vote Queue | Live Room Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-6">
          {/* Synced Stage Card */}
          <div className="bg-[#181818] border border-white/[0.06] rounded-xl p-5 sm:p-6 relative overflow-hidden">
            {/* Floating Emoji Reactions from ALL users in room */}
            <div className="absolute right-4 sm:right-6 bottom-16 flex flex-col items-end gap-1.5 pointer-events-none z-10">
              {floatingReactions.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center gap-1.5 bg-black/70 backdrop-blur-sm border border-white/10 rounded-full px-2.5 py-1 animate-bounce"
                >
                  <span className="text-lg">{r.emoji}</span>
                  <span className="text-[10px] font-bold text-[#1ed760]">
                    {r.sender}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-5">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-lg bg-gradient-to-br from-[#1db954] to-[#064e3b] flex items-center justify-center shrink-0 shadow-xl overflow-hidden">
                {activeStageSong?.coverUrl ? (
                  <img
                    src={activeStageSong.coverUrl}
                    alt={activeStageSong.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Music className="h-11 w-11 text-white" />
                )}
              </div>

              <div className="flex-1 text-center sm:text-left min-w-0 w-full">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1ed760]">
                  {roomSong?.startedBy
                    ? `Synced by ${roomSong.startedBy}`
                    : "Now Playing in Room"}
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white truncate mt-1">
                  {activeStageSong?.title || "Pick a track to start jamming"}
                </h2>
                <p className="text-sm text-[#b3b3b3] truncate">
                  {activeStageSong?.artist ||
                    "Add songs from Sublime catalog below to sync with everyone"}
                </p>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-4">
                  {["🔥", "💚", "🎶", "👏", "✨"].map((em) => (
                    <button
                      key={em}
                      type="button"
                      disabled={wsStatus !== "connected"}
                      onClick={() => triggerReaction(em)}
                      className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 hover:scale-110 active:scale-95 disabled:opacity-40 transition-all text-base"
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Democratic Vote Queue */}
          <div className="bg-[#181818] border border-white/[0.06] rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold text-white">
                  Democratic Queue ({voteQueue.length})
                </h3>
                <p className="text-xs text-[#b3b3b3]">
                  Everyone in room {roomCode} votes in realtime
                </p>
              </div>
              <Button
                variant="spotify"
                size="sm"
                onClick={() => setShowCatalogPicker((prev) => !prev)}
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Song
              </Button>
            </div>

            {/* Real Catalog Song Picker */}
            {showCatalogPicker && (
              <div className="rounded-lg bg-[#121212] border border-white/10 p-3 space-y-2.5">
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Search published songs to add to queue..."
                  className="w-full bg-[#242424] rounded-md h-9 px-3 text-xs text-white placeholder:text-[#b3b3b3] focus:outline-none"
                />
                <div className="max-h-48 overflow-y-auto space-y-1.5">
                  {filteredCatalog.length === 0 ? (
                    <p className="text-xs text-[#b3b3b3] text-center py-4">
                      No published songs available yet.
                    </p>
                  ) : (
                    filteredCatalog.slice(0, 20).map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center justify-between gap-2 p-2 rounded-md hover:bg-white/[0.06]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {s.avatar ? (
                            <img
                              src={s.avatar}
                              alt={s.name}
                              className="w-8 h-8 rounded object-cover shrink-0"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded bg-[#282828] flex items-center justify-center shrink-0">
                              <Music className="h-3.5 w-3.5 text-[#b3b3b3]" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-white truncate">
                              {s.name}
                            </p>
                            <p className="text-[11px] text-[#b3b3b3] truncate">
                              {s.artistName}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handlePlayInRoom(toJamSong(s))}
                            className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-[#1ed760] hover:text-black text-[11px] font-bold text-white transition-colors"
                          >
                            Play now
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddToQueue(s)}
                            className="px-2.5 py-1 rounded-full bg-[#1ed760] hover:bg-[#3be477] text-[11px] font-bold text-black transition-colors"
                          >
                            + Queue
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {voteQueue.length === 0 ? (
              <div className="text-center py-8 rounded-lg bg-white/[0.02] border border-dashed border-white/10">
                <Music className="h-8 w-8 text-[#727272] mx-auto mb-2" />
                <p className="text-sm font-semibold text-white">
                  Queue is empty
                </p>
                <p className="text-xs text-[#b3b3b3] mt-1">
                  Click &quot;Add Song&quot; to nominate tracks from Sublime&apos;s library.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {voteQueue.map((item, idx) => {
                  const hasVoted = item.voterIds?.includes(clientIdentity.userId);
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-xs font-bold text-[#1ed760] w-5 shrink-0">
                          #{idx + 1}
                        </span>
                        {item.coverUrl ? (
                          <img
                            src={item.coverUrl}
                            alt={item.title}
                            className="w-9 h-9 rounded object-cover shrink-0"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded bg-[#282828] flex items-center justify-center shrink-0">
                            <Music className="h-4 w-4 text-[#b3b3b3]" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white truncate">
                            {item.title}
                          </p>
                          <p className="text-xs text-[#b3b3b3] truncate">
                            {item.artist}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handlePlayInRoom(item)}
                          className="p-2 rounded-full bg-white/10 hover:bg-[#1ed760] hover:text-black text-white transition-colors"
                          title="Play for everyone in room"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleVote(item.id)}
                          className={cn(
                            "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-colors",
                            hasVoted
                              ? "bg-[#1ed760] text-black"
                              : "bg-[#282828] text-white hover:bg-[#333333]"
                          )}
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                          <span>{item.votes}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Live Room Chat */}
        <div className="lg:col-span-2 bg-[#181818] border border-white/[0.06] rounded-xl p-5 flex flex-col h-[460px] lg:h-[540px]">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <h3 className="text-base font-bold text-white">Room Chat</h3>
            <span className="text-[11px] font-semibold text-[#b3b3b3]">
              Room {roomCode}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto py-4 space-y-3 pr-1">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4">
                <Radio className="h-8 w-8 text-[#1ed760]/60 mb-2" />
                <p className="text-sm font-semibold text-white">
                  Say hello to Room {roomCode}!
                </p>
                <p className="text-xs text-[#b3b3b3] mt-1">
                  Share the invite link so friends can chat, drop reactions, and
                  sync tracks with you in realtime.
                </p>
              </div>
            ) : (
              messages.map((m) => {
                const isMe = m.userId === clientIdentity.userId;
                return (
                  <div
                    key={m.id}
                    className={cn(
                      "flex items-start gap-2.5",
                      isMe && "flex-row-reverse"
                    )}
                  >
                    {m.avatar ? (
                      <img
                        src={m.avatar}
                        alt={m.sender}
                        className="w-7 h-7 rounded-full object-cover shrink-0 mt-0.5"
                      />
                    ) : (
                      <div
                        className={cn(
                          "w-7 h-7 rounded-full text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5",
                          isMe
                            ? "bg-[#1ed760] text-black"
                            : "bg-[#282828] text-white"
                        )}
                      >
                        {m.sender.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div
                      className={cn(
                        "max-w-[80%] space-y-0.5",
                        isMe && "items-end flex flex-col"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-[#1ed760]">
                          {isMe ? "You" : m.sender}
                        </span>
                        <span className="text-[10px] text-[#a7a7a7]">
                          {formatClock(m.timestamp)}
                        </span>
                      </div>
                      <p
                        className={cn(
                          "text-sm rounded-xl px-3 py-2 break-words",
                          isMe
                            ? "bg-[#1ed760]/20 text-white border border-[#1ed760]/30"
                            : "bg-white/[0.06] text-white/95"
                        )}
                      >
                        {m.text}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={chatEndRef} />
          </div>

          <form
            onSubmit={handleSendChat}
            className="flex items-center gap-2 pt-3 border-t border-white/10"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              disabled={wsStatus !== "connected"}
              placeholder={
                wsStatus === "connected"
                  ? "Message everyone in this room..."
                  : "Connecting to Jam Room..."
              }
              className="flex-1 bg-[#121212] border border-white/10 focus:border-white disabled:opacity-50 rounded-full h-10 px-4 text-xs text-white placeholder:text-[#a7a7a7] focus:outline-none"
            />
            <button
              type="submit"
              disabled={wsStatus !== "connected" || !chatInput.trim()}
              className="w-10 h-10 rounded-full bg-[#1ed760] hover:bg-[#3be477] disabled:opacity-40 text-black flex items-center justify-center shrink-0 transition-colors"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function LiveJamRoomPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-full flex items-center justify-center py-20 text-[#b3b3b3] gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-[#1ed760]" />
          <span>Joining Jam Room...</span>
        </div>
      }
    >
      <LiveJamRoomInner />
    </Suspense>
  );
}
