"use client";

import { useState } from "react";
import { useMusicPlayer } from "@/contexts/music-player-context";
import { useAuth } from "@/contexts/auth-context";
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
} from "lucide-react";

interface JamMessage {
  id: string;
  sender: string;
  text: string;
  time: string;
}

interface QueueVoteItem {
  id: string;
  title: string;
  artist: string;
  votes: number;
  voted: boolean;
}

export default function LiveJamRoomPage() {
  const { user } = useAuth();
  const { currentSong, playSong } = useMusicPlayer();
  const [roomCode, setRoomCode] = useState("SUB-8492");
  const [copied, setCopied] = useState(false);
  const [floatingReactions, setFloatingReactions] = useState<
    { id: number; emoji: string }[]
  >([]);

  const [messages, setMessages] = useState<JamMessage[]>([
    {
      id: "1",
      sender: "Minh Anh",
      text: "Welcome to the late-night focus room! Drop your next song votes below.",
      time: "now",
    },
    {
      id: "2",
      sender: "Tuan Kiet",
      text: "Turn on Rain 40% in the Audio FX Studio — pure perfection!",
      time: "now",
    },
  ]);
  const [chatInput, setChatInput] = useState("");

  const [voteQueue, setVoteQueue] = useState<QueueVoteItem[]>([
    { id: "v1", title: "Midnight Dreams", artist: "Jane Smith", votes: 7, voted: false },
    { id: "v2", title: "City Lights", artist: "Mike Johnson", votes: 5, voted: false },
    { id: "v3", title: "Ocean Waves", artist: "Sarah Wilson", votes: 3, voted: false },
  ]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const triggerReaction = (emoji: string) => {
    const id = Date.now() + Math.random();
    setFloatingReactions((prev) => [...prev, { id, emoji }]);
    setTimeout(() => {
      setFloatingReactions((prev) => prev.filter((r) => r.id !== id));
    }, 1400);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        sender: user?.firstName || "You",
        text: chatInput.trim(),
        time: "just now",
      },
    ]);
    setChatInput("");
  };

  const handleVote = (id: string) => {
    setVoteQueue((prev) =>
      prev
        .map((item) =>
          item.id === id
            ? {
                ...item,
                votes: item.voted ? item.votes - 1 : item.votes + 1,
                voted: !item.voted,
              }
            : item
        )
        .sort((a, b) => b.votes - a.votes)
    );
  };

  return (
    <div className="min-h-full bg-gradient-to-b from-[#064e3b]/60 via-[#121212] to-[#121212] bg-[length:100%_300px] bg-no-repeat px-6 py-6 space-y-6">
      {/* Room Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#1ed760] flex items-center gap-1.5">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            Live Synced Listening Room
          </span>
          <h1 className="text-3xl font-black tracking-tight text-white mt-1">
            Sublime Jam Session
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2 bg-[#181818] border border-white/10 rounded-full px-4 h-10 text-xs">
            <Users className="h-4 w-4 text-[#1ed760]" />
            <span className="font-bold text-white">14 listeners</span>
          </div>

          <button
            type="button"
            onClick={handleCopyCode}
            className="flex items-center gap-2 bg-[#242424] hover:bg-[#2a2a2a] rounded-full px-4 h-10 text-xs font-bold text-white transition-colors"
          >
            <span>Room: {roomCode}</span>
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
              setRoomCode(
                `SUB-${Math.floor(1000 + Math.random() * 9000)}`
              )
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
          <div className="bg-[#181818] border border-white/[0.06] rounded-xl p-6 relative overflow-hidden">
            {/* Floating Emoji Reactions */}
            <div className="absolute right-6 bottom-16 flex flex-col gap-2 pointer-events-none">
              {floatingReactions.map((r) => (
                <span
                  key={r.id}
                  className="text-2xl animate-bounce"
                >
                  {r.emoji}
                </span>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-5">
              <div className="w-28 h-28 rounded-lg bg-gradient-to-br from-[#1db954] to-[#064e3b] flex items-center justify-center shrink-0 shadow-xl">
                {currentSong?.coverUrl ? (
                  <img
                    src={currentSong.coverUrl}
                    alt={currentSong.title}
                    className="w-full h-full object-cover rounded-lg"
                  />
                ) : (
                  <Music className="h-12 w-12 text-white" />
                )}
              </div>

              <div className="flex-1 text-center sm:text-left min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1ed760]">
                  Now Playing in Room
                </span>
                <h2 className="text-2xl font-extrabold text-white truncate mt-1">
                  {currentSong?.title || "Summer Vibes"}
                </h2>
                <p className="text-sm text-[#b3b3b3]">
                  {currentSong?.artist || "John Doe"}
                </p>

                <div className="flex items-center justify-center sm:justify-start gap-2 mt-4">
                  {["🔥", "💚", "🎶", "👏", "✨"].map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => triggerReaction(em)}
                      className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 hover:scale-110 transition-all text-base"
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
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">
                Democratic Queue (Vote Next Track)
              </h3>
              <span className="text-xs text-[#b3b3b3]">
                Highest voted plays next
              </span>
            </div>

            <div className="space-y-2">
              {voteQueue.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-bold text-[#1ed760] w-5">
                      #{idx + 1}
                    </span>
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
                      onClick={() =>
                        playSong({
                          id: item.id,
                          title: item.title,
                          artist: item.artist,
                          album: "Jam Queue",
                          duration: 210,
                        })
                      }
                      className="p-2 rounded-full bg-white/10 hover:bg-[#1ed760] hover:text-black text-white transition-colors"
                      title="Play now"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleVote(item.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                        item.voted
                          ? "bg-[#1ed760] text-black"
                          : "bg-[#282828] text-white hover:bg-[#333333]"
                      }`}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      <span>{item.votes}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live Room Chat */}
        <div className="lg:col-span-2 bg-[#181818] border border-white/[0.06] rounded-xl p-5 flex flex-col h-[480px]">
          <h3 className="text-base font-bold text-white pb-3 border-b border-white/10">
            Room Chat
          </h3>

          <div className="flex-1 overflow-y-auto py-4 space-y-3">
            {messages.map((m) => (
              <div key={m.id} className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#1ed760]">
                    {m.sender}
                  </span>
                  <span className="text-[10px] text-[#a7a7a7]">{m.time}</span>
                </div>
                <p className="text-sm text-white/90 bg-white/[0.05] rounded-lg px-3 py-2">
                  {m.text}
                </p>
              </div>
            ))}
          </div>

          <form onSubmit={handleSendChat} className="flex items-center gap-2 pt-3 border-t border-white/10">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Say something to the room..."
              className="flex-1 bg-[#121212] border border-white/10 focus:border-white rounded-full h-10 px-4 text-xs text-white placeholder:text-[#a7a7a7] focus:outline-none"
            />
            <button
              type="submit"
              className="w-10 h-10 rounded-full bg-[#1ed760] hover:bg-[#3be477] text-black flex items-center justify-center shrink-0"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
