"use client";

import * as React from "react";
import { useState, useRef, useEffect } from "react";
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
  Maximize2,
  ListMusic,
  PanelRight,
  Music,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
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

export function MusicPlayer({
  currentSong = {
    id: "1",
    title: "Summer Vibes",
    artist: "John Doe",
    album: "Summer Collection",
    duration: 225,
    coverUrl: "",
    isLiked: true,
  },
  isPlaying = false,
  volume = 70,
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
  onExpand,
  onQueueToggle,
  onNowPlayingToggle,
}: MusicPlayerProps) {
  const [currentTime, setCurrentTime] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const volumeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCurrentTime(0);
  }, [currentSong?.id]);

  useEffect(() => {
    if (isPlaying && !isDragging && currentSong?.duration) {
      const interval = setInterval(() => {
        setCurrentTime((prev) =>
          prev >= currentSong.duration ? 0 : prev + 1
        );
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isPlaying, isDragging, currentSong?.duration]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const progressPercent = currentSong?.duration
    ? Math.min((currentTime / currentSong.duration) * 100, 100)
    : 0;

  const updateProgressFromClientX = (clientX: number) => {
    if (!progressRef.current || !currentSong?.duration) return;
    const rect = progressRef.current.getBoundingClientRect();
    const percentage = Math.min(
      Math.max((clientX - rect.left) / rect.width, 0),
      1
    );
    const newTime = percentage * currentSong.duration;
    setCurrentTime(newTime);
    onSeek?.(newTime);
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

  return (
    <footer className="h-[76px] shrink-0 bg-black px-4 flex items-center justify-between gap-4">
      {/* Left: Square Album Cover + Track Info + Like */}
      <div className="flex items-center gap-3.5 w-[30%] min-w-[180px]">
        <button
          type="button"
          onClick={onNowPlayingToggle}
          className="w-14 h-14 rounded-[4px] bg-gradient-to-br from-[#282828] to-[#121212] overflow-hidden shrink-0 flex items-center justify-center shadow-md hover:brightness-110 transition"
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
              <Music className="h-6 w-6 text-white" />
            </div>
          )}
        </button>

        <div className="min-w-0">
          <button
            type="button"
            onClick={onNowPlayingToggle}
            className="text-sm font-medium text-white hover:underline truncate block text-left max-w-[180px] lg:max-w-[220px]"
          >
            {currentSong?.title || "No track selected"}
          </button>
          <p className="text-xs text-[#b3b3b3] hover:text-white hover:underline truncate cursor-pointer">
            {currentSong?.artist || "Unknown artist"}
          </p>
        </div>

        <button
          type="button"
          onClick={onLikeToggle}
          aria-label="Save to Liked Songs"
          className={cn(
            "ml-1 p-1.5 transition-transform hover:scale-110",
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

      {/* Center: Playback Controls + Seek Bar */}
      <div className="flex flex-col items-center justify-center gap-1.5 w-[40%] max-w-[620px]">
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
              setIsDragging(true);
              updateProgressFromClientX(e.clientX);

              const handleMove = (ev: MouseEvent) =>
                updateProgressFromClientX(ev.clientX);
              const handleUp = () => {
                setIsDragging(false);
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
            {formatTime(currentSong?.duration || 0)}
          </span>
        </div>
      </div>

      {/* Right: Now Playing Toggle + Queue + Volume + Fullscreen */}
      <div className="flex items-center justify-end gap-3 w-[30%] min-w-[180px]">
        <button
          type="button"
          onClick={onNowPlayingToggle}
          title="Now Playing View"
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

        <button
          type="button"
          onClick={onQueueToggle}
          title="Queue"
          className="p-1.5 text-[#b3b3b3] hover:text-white transition-colors"
        >
          <ListMusic className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2">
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
            className="w-24 h-3 flex items-center cursor-pointer group"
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

        <button
          type="button"
          onClick={onExpand}
          title="Full screen"
          className="p-1.5 text-[#b3b3b3] hover:text-white transition-colors hidden xl:flex"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
      </div>
    </footer>
  );
}
