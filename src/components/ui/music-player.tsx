"use client";

import * as React from "react";
import { useState, useRef } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Volume1,
  VolumeX,
  Shuffle,
  Repeat,
  Repeat1,
  Heart,
  PanelRight,
  Music,
  Sliders,
  Timer,
  CloudRain,
  Coffee,
  Waves,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useMusicPlayer } from "@/contexts/music-player-context";
import { AudioFxPreset } from "@/lib/audio-studio";
import { ArtistCredit } from "@/api/api.service";
import { ArtistLinks } from "@/components/ui/artist-links";

interface Song {
  id: string;
  title: string;
  artist: string;
  artists?: ArtistCredit[];
  album: string;
  duration: number;
  audioUrl?: string;
  coverUrl?: string;
  isLiked?: boolean;
}

interface MusicPlayerProps {
  currentSong?: Song;
  isPlaying?: boolean;
  volume?: number;
  isMuted?: boolean;
  isShuffled?: boolean;
  repeatMode?: "none" | "one" | "all";
  isNowPlayingOpen?: boolean;
  onPlayPause?: () => void;
  onSkipNext?: () => void;
  onSkipPrevious?: () => void;
  onVolumeChange?: (volume: number) => void;
  onMuteToggle?: () => void;
  onShuffleToggle?: () => void;
  onRepeatToggle?: () => void;
  onLikeToggle?: () => void;
  onSeek?: (position: number) => void;
  onExpand?: () => void;
  onQueueToggle?: () => void;
  onNowPlayingToggle?: () => void;
}

const FX_PRESETS: { id: AudioFxPreset; label: string }[] = [
  { id: "normal", label: "Normal" },
  { id: "slowed-reverb", label: "Slowed + Reverb" },
  { id: "nightcore", label: "Nightcore" },
  { id: "bass-boost", label: "Bass Boost" },
  { id: "8d", label: "8D Audio" },
  { id: "vocal", label: "Vocal Focus" },
];

export function MusicPlayer({
  currentSong,
  isPlaying = false,
  volume = 75,
  isMuted = false,
  isShuffled = false,
  repeatMode = "none",
  isNowPlayingOpen = false,
  onPlayPause,
  onSkipNext,
  onSkipPrevious,
  onVolumeChange,
  onMuteToggle,
  onShuffleToggle,
  onRepeatToggle,
  onLikeToggle,
  onSeek,
  onNowPlayingToggle,
}: MusicPlayerProps) {
  const {
    currentTime,
    duration,
    fxPreset,
    setFxPreset,
    ambientLevels,
    setAmbientLevel,
    pomodoroActive,
    pomodoroMode,
    pomodoroSecondsLeft,
    togglePomodoro,
    resetPomodoro,
    sleepSecondsLeft,
    setSleepTimerMinutes,
  } = useMusicPlayer();

  const [openPopover, setOpenPopover] = useState<"fx" | "timer" | null>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const volumeRef = useRef<HTMLDivElement>(null);

  const totalDuration = duration || currentSong?.duration || 0;
  const progressPercent =
    totalDuration > 0 ? Math.min((currentTime / totalDuration) * 100, 100) : 0;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const updateProgressFromClientX = (clientX: number) => {
    if (!progressRef.current || !totalDuration) return;
    const rect = progressRef.current.getBoundingClientRect();
    const percentage = Math.min(
      Math.max((clientX - rect.left) / rect.width, 0),
      1
    );
    onSeek?.(percentage * totalDuration);
  };

  const updateVolumeFromClientX = (clientX: number) => {
    if (!volumeRef.current) return;
    const rect = volumeRef.current.getBoundingClientRect();
    const newVolume = Math.round(
      Math.min(Math.max(((clientX - rect.left) / rect.width) * 100, 0), 100)
    );
    onVolumeChange?.(newVolume);
  };

  const effectiveVolume = isMuted ? 0 : volume;
  const hasActiveFx =
    fxPreset !== "normal" ||
    ambientLevels.rain > 0 ||
    ambientLevels.cafe > 0 ||
    ambientLevels.ocean > 0;
  const hasActiveTimer = pomodoroActive || sleepSecondsLeft !== null;

  return (
    <footer className="h-[68px] md:h-[76px] shrink-0 bg-black px-2.5 sm:px-4 flex items-center justify-between gap-2 md:gap-4 relative z-40 border-t border-white/[0.06] md:border-t-0">
      {/* Mobile Top Edge Progress Bar */}
      <div
        className="md:hidden absolute top-0 left-0 right-0 h-1 bg-[#2a2a2a] cursor-pointer"
        onClick={(e) => {
          if (!totalDuration) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const pct = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
          onSeek?.(pct * totalDuration);
        }}
      >
        <div
          className="h-full bg-[#1ed760] transition-[width] duration-150"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Left: Square Album Cover + Track Info + Like */}
      <div className="flex items-center gap-2.5 sm:gap-3.5 flex-1 md:flex-none md:w-[30%] min-w-0 md:min-w-[180px]">
        <button
          type="button"
          onClick={onNowPlayingToggle}
          className="w-11 h-11 md:w-14 md:h-14 rounded-[4px] bg-gradient-to-br from-[#282828] to-[#121212] overflow-hidden shrink-0 flex items-center justify-center shadow-md hover:brightness-110 transition"
          title="Now Playing View"
        >
          {currentSong?.coverUrl ? (
            <img
              src={currentSong.coverUrl}
              alt={currentSong.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#1db954]/80 to-[#0f3d21] flex items-center justify-center">
              <Music className="h-5 w-5 md:h-6 md:w-6 text-white" />
            </div>
          )}
        </button>

        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={onNowPlayingToggle}
            className="text-xs sm:text-sm font-medium text-white hover:underline truncate block text-left w-full"
          >
            {currentSong?.title || "No track selected"}
          </button>
          <div className="text-[11px] sm:text-xs text-[#b3b3b3] truncate">
            {currentSong ? (
              <ArtistLinks
                artists={currentSong.artists}
                fallbackName={currentSong.artist || "Unknown artist"}
              />
            ) : (
              <span>Unknown artist</span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onLikeToggle}
          aria-label="Save to Liked Songs"
          className={cn(
            "p-1.5 transition-transform hover:scale-110 shrink-0",
            currentSong?.isLiked
              ? "text-[#1ed760]"
              : "text-[#b3b3b3] hover:text-white"
          )}
        >
          <Heart
            className={cn("h-4 w-4", currentSong?.isLiked && "fill-current")}
          />
        </button>
      </div>

      {/* Mobile Compact Playback Controls */}
      <div className="flex md:hidden items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onSkipPrevious}
          aria-label="Previous"
          className="p-1.5 text-[#b3b3b3] hover:text-white transition-colors"
        >
          <SkipBack className="h-4 w-4 fill-current" />
        </button>

        <button
          type="button"
          onClick={onPlayPause}
          aria-label={isPlaying ? "Pause" : "Play"}
          className="w-9 h-9 rounded-full bg-white active:scale-95 text-black flex items-center justify-center transition-transform"
        >
          {isPlaying ? (
            <Pause className="h-4 w-4 fill-current" />
          ) : (
            <Play className="h-4 w-4 fill-current ml-0.5" />
          )}
        </button>

        <button
          type="button"
          onClick={onSkipNext}
          aria-label="Next"
          className="p-1.5 text-[#b3b3b3] hover:text-white transition-colors"
        >
          <SkipForward className="h-4 w-4 fill-current" />
        </button>
      </div>

      {/* Center (md+): Playback Controls + Seek Bar */}
      <div className="hidden md:flex flex-col items-center justify-center gap-1.5 w-[40%] max-w-[620px]">
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={onShuffleToggle}
            aria-label="Shuffle"
            className={cn(
              "relative p-1 transition-colors",
              isShuffled
                ? "text-[#1ed760]"
                : "text-[#b3b3b3] hover:text-white"
            )}
          >
            <Shuffle className="h-4 w-4" />
            {isShuffled && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#1ed760]" />
            )}
          </button>

          <button
            type="button"
            onClick={onSkipPrevious}
            aria-label="Previous"
            className="p-1 text-[#b3b3b3] hover:text-white transition-colors"
          >
            <SkipBack className="h-4 w-4 fill-current" />
          </button>

          <button
            type="button"
            onClick={onPlayPause}
            aria-label={isPlaying ? "Pause" : "Play"}
            className="w-8 h-8 rounded-full bg-white hover:scale-105 active:scale-95 text-black flex items-center justify-center transition-transform"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="h-4 w-4 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onSkipNext}
            aria-label="Next"
            className="p-1 text-[#b3b3b3] hover:text-white transition-colors"
          >
            <SkipForward className="h-4 w-4 fill-current" />
          </button>

          <button
            type="button"
            onClick={onRepeatToggle}
            aria-label="Repeat"
            className={cn(
              "relative p-1 transition-colors",
              repeatMode !== "none"
                ? "text-[#1ed760]"
                : "text-[#b3b3b3] hover:text-white"
            )}
          >
            {repeatMode === "one" ? (
              <Repeat1 className="h-4 w-4" />
            ) : (
              <Repeat className="h-4 w-4" />
            )}
            {repeatMode !== "none" && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#1ed760]" />
            )}
          </button>
        </div>

        {/* Seek Bar */}
        <div className="flex items-center gap-2 w-full">
          <span className="text-[11px] text-[#a7a7a7] time-label text-right">
            {formatTime(currentTime)}
          </span>

          <div
            ref={progressRef}
            className="flex-1 h-3 flex items-center cursor-pointer group progress-bar-container"
            onMouseDown={(e) => {
              e.preventDefault();
              updateProgressFromClientX(e.clientX);
              const handleMove = (ev: MouseEvent) =>
                updateProgressFromClientX(ev.clientX);
              const handleUp = () => {
                document.removeEventListener("mousemove", handleMove);
                document.removeEventListener("mouseup", handleUp);
              };
              document.addEventListener("mousemove", handleMove);
              document.addEventListener("mouseup", handleUp);
            }}
          >
            <div className="w-full h-1 bg-[#4d4d4d] rounded-full relative">
              <div
                className="h-full bg-white group-hover:bg-[#1ed760] rounded-full relative transition-colors"
                style={{ width: `${progressPercent}%` }}
              >
                <div className="progress-bar-thumb" />
              </div>
            </div>
          </div>

          <span className="text-[11px] text-[#a7a7a7] time-label text-left">
            {formatTime(totalDuration)}
          </span>
        </div>
      </div>

      {/* Right: Audio FX Studio + Focus/Sleep Timer + Now Playing + Volume */}
      <div className="flex items-center justify-end gap-1 sm:gap-2.5 md:w-[30%] md:min-w-[200px] shrink-0 relative">
        {/* Audio FX & Ambient Mixer Trigger */}
        <button
          type="button"
          onClick={() =>
            setOpenPopover((prev) => (prev === "fx" ? null : "fx"))
          }
          title="Audio FX & Ambient Mixer"
          className={cn(
            "relative p-1.5 transition-colors",
            hasActiveFx || openPopover === "fx"
              ? "text-[#1ed760]"
              : "text-[#b3b3b3] hover:text-white"
          )}
        >
          <Sliders className="h-4 w-4" />
          {hasActiveFx && (
            <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#1ed760]" />
          )}
        </button>

        {/* Pomodoro & Sleep Fade-out Trigger */}
        <button
          type="button"
          onClick={() =>
            setOpenPopover((prev) => (prev === "timer" ? null : "timer"))
          }
          title="Pomodoro & Sleep Timer"
          className={cn(
            "relative p-1.5 flex items-center gap-1 transition-colors",
            hasActiveTimer || openPopover === "timer"
              ? "text-[#1ed760]"
              : "text-[#b3b3b3] hover:text-white"
          )}
        >
          <Timer className="h-4 w-4" />
          {pomodoroActive && (
            <span className="text-[10px] font-bold tabular-nums">
              {formatTime(pomodoroSecondsLeft)}
            </span>
          )}
          {!pomodoroActive && sleepSecondsLeft !== null && (
            <span className="text-[10px] font-bold tabular-nums">
              {formatTime(sleepSecondsLeft)}
            </span>
          )}
        </button>

        {/* Now Playing View Toggle */}
        <button
          type="button"
          onClick={onNowPlayingToggle}
          title="Now Playing & Moments"
          className={cn(
            "relative p-1.5 transition-colors",
            isNowPlayingOpen
              ? "text-[#1ed760]"
              : "text-[#b3b3b3] hover:text-white"
          )}
        >
          <PanelRight className="h-4 w-4" />
          {isNowPlayingOpen && (
            <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#1ed760]" />
          )}
        </button>

        {/* Volume (hidden on mobile phones; visible on md+) */}
        <div className="hidden md:flex items-center gap-2">
          <button
            type="button"
            onClick={onMuteToggle}
            aria-label="Mute"
            className="p-1 text-[#b3b3b3] hover:text-white transition-colors"
          >
            {effectiveVolume === 0 ? (
              <VolumeX className="h-4 w-4" />
            ) : effectiveVolume < 50 ? (
              <Volume1 className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>

          <div
            ref={volumeRef}
            className="w-20 lg:w-24 h-3 flex items-center cursor-pointer group"
            onMouseDown={(e) => {
              e.preventDefault();
              updateVolumeFromClientX(e.clientX);
              const handleMove = (ev: MouseEvent) =>
                updateVolumeFromClientX(ev.clientX);
              const handleUp = () => {
                document.removeEventListener("mousemove", handleMove);
                document.removeEventListener("mouseup", handleUp);
              };
              document.addEventListener("mousemove", handleMove);
              document.addEventListener("mouseup", handleUp);
            }}
          >
            <div className="w-full h-1 bg-[#4d4d4d] rounded-full relative">
              <div
                className="h-full bg-white group-hover:bg-[#1ed760] rounded-full relative transition-colors"
                style={{ width: `${effectiveVolume}%` }}
              >
                <div className="progress-bar-thumb" />
              </div>
            </div>
          </div>
        </div>

        {/* Floating Popover: Audio FX & Ambient Mixer */}
        {openPopover === "fx" && (
          <div className="fixed bottom-[76px] right-2.5 sm:absolute sm:bottom-14 sm:right-0 w-[calc(100vw-1.25rem)] max-w-80 bg-[#1f1f1f] border border-white/10 rounded-xl p-4 shadow-2xl space-y-4 z-50">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-white">
                Audio FX Studio
              </span>
              <button
                type="button"
                onClick={() => {
                  setFxPreset("normal");
                  setAmbientLevel("rain", 0);
                  setAmbientLevel("cafe", 0);
                  setAmbientLevel("ocean", 0);
                }}
                className="text-[11px] text-[#b3b3b3] hover:text-white"
              >
                Reset all
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {FX_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setFxPreset(p.id)}
                  className={cn(
                    "px-3 py-1.5 rounded-md text-xs font-semibold transition-colors text-left",
                    fxPreset === p.id
                      ? "bg-[#1ed760] text-black"
                      : "bg-[#2a2a2a] text-white hover:bg-[#333333]"
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="border-t border-white/10 pt-3 space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] block">
                Ambient Sound Mixer
              </span>

              {[
                { key: "rain" as const, label: "Rain", icon: CloudRain },
                { key: "cafe" as const, label: "Lo-fi Cafe", icon: Coffee },
                { key: "ocean" as const, label: "Ocean Waves", icon: Waves },
              ].map((amb) => (
                <div key={amb.key} className="flex items-center gap-2.5">
                  <amb.icon className="h-4 w-4 text-[#1ed760] shrink-0" />
                  <span className="text-xs text-white w-20">{amb.label}</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={ambientLevels[amb.key]}
                    onChange={(e) =>
                      setAmbientLevel(amb.key, Number(e.target.value))
                    }
                    className="flex-1 accent-[#1ed760] h-1 cursor-pointer"
                  />
                  <span className="text-[11px] text-[#b3b3b3] w-7 text-right tabular-nums">
                    {ambientLevels[amb.key]}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Floating Popover: Pomodoro & Sleep Fade-out */}
        {openPopover === "timer" && (
          <div className="fixed bottom-[76px] right-2.5 sm:absolute sm:bottom-14 sm:right-0 w-[calc(100vw-1.25rem)] max-w-72 bg-[#1f1f1f] border border-white/10 rounded-xl p-4 shadow-2xl space-y-4 z-50">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">
                  Pomodoro Focus
                </span>
                <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#1ed760]/15 text-[#1ed760]">
                  {pomodoroMode}
                </span>
              </div>
              <div className="text-3xl font-black text-white tabular-nums text-center py-2 bg-[#121212] rounded-lg">
                {formatTime(pomodoroSecondsLeft)}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePomodoro}
                  className="flex-1 py-1.5 rounded-full bg-[#1ed760] hover:bg-[#3be477] text-black text-xs font-bold transition-colors"
                >
                  {pomodoroActive ? "Pause" : "Start Focus"}
                </button>
                <button
                  type="button"
                  onClick={resetPomodoro}
                  className="p-1.5 rounded-full bg-[#2a2a2a] hover:bg-[#383838] text-white"
                  title="Reset"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="border-t border-white/10 pt-3 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] block">
                Smart Sleep Timer (30s fade-out)
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {[null, 15, 30, 60].map((min) => (
                  <button
                    key={String(min)}
                    type="button"
                    onClick={() => setSleepTimerMinutes(min)}
                    className={cn(
                      "py-1.5 rounded-md text-xs font-semibold transition-colors",
                      (min === null && sleepSecondsLeft === null) ||
                        (min !== null &&
                          sleepSecondsLeft !== null &&
                          Math.ceil(sleepSecondsLeft / 60) === min)
                        ? "bg-white text-black"
                        : "bg-[#2a2a2a] text-white hover:bg-[#333333]"
                    )}
                  >
                    {min === null ? "Off" : `${min}m`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </footer>
  );
}
