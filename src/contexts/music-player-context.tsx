"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from "react";
import {
  AudioFxPreset,
  AmbientLevels,
  AudioStudioEngine,
} from "@/lib/audio-studio";
import {
  clearMediaSession,
  registerMediaSessionActionHandlers,
  updateMediaSessionMetadata,
  updateMediaSessionPlaybackState,
  updateMediaSessionPositionState,
} from "@/lib/media-session";
import { AXIOS_API, ArtistCredit } from "@/api/api.service";
import { useAuth } from "@/contexts/auth-context";

export interface Song {
  id: string;
  title: string;
  artist: string;
  artists?: ArtistCredit[];
  album: string;
  duration: number;
  audioUrl?: string;
  coverUrl?: string;
  isLiked?: boolean;
  genre?: string;
  playCount?: number;
  releaseDate?: string;
  lyrics?: string;
}

interface MusicPlayerContextType {
  currentSong: Song | null;
  setCurrentSong: (song: Song | null) => void;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  currentTime: number;
  duration: number;
  volume: number;
  setVolume: (volume: number) => void;
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
  isShuffled: boolean;
  setIsShuffled: (shuffled: boolean) => void;
  repeatMode: "none" | "one" | "all";
  setRepeatMode: (mode: "none" | "one" | "all") => void;
  queue: Song[];
  setQueue: (queue: Song[]) => void;
  addToQueue: (song: Song) => void;
  removeFromQueue: (songId: string) => void;
  clearQueue: () => void;

  // Real-time Audio FX & Ambient Mixer
  fxPreset: AudioFxPreset;
  setFxPreset: (preset: AudioFxPreset) => void;
  ambientLevels: AmbientLevels;
  setAmbientLevel: (key: keyof AmbientLevels, value: number) => void;

  // Pomodoro & Smart Sleep Fade-out
  pomodoroActive: boolean;
  pomodoroMode: "focus" | "break";
  pomodoroSecondsLeft: number;
  togglePomodoro: () => void;
  resetPomodoro: () => void;
  sleepSecondsLeft: number | null;
  setSleepTimerMinutes: (minutes: number | null) => void;

  // Real-time synced Liked Songs state
  likedSongIds: Set<string>;
  likedCount: number;
  isSongLiked: (songId?: string) => boolean;
  toggleSongLike: (songId: string) => Promise<boolean>;
  refreshLikedSongs: () => Promise<void>;

  // Player actions
  playSong: (song: Song, list?: Song[]) => void;
  playPause: () => void;
  skipNext: () => void;
  skipPrevious: () => void;
  seekTo: (position: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  toggleLike: () => void;
}

const MusicPlayerContext = createContext<MusicPlayerContextType | undefined>(
  undefined
);

export function MusicPlayerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated } = useAuth();
  const [currentSong, setCurrentSongState] = useState<Song | null>(null);
  const [likedSongIds, setLikedSongIds] = useState<Set<string>>(new Set());
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(75);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [repeatMode, setRepeatMode] = useState<"none" | "one" | "all">("none");
  const [queue, setQueue] = useState<Song[]>([]);

  // Audio Studio FX & Ambient state
  const [fxPreset, setFxPresetState] = useState<AudioFxPreset>("normal");
  const [ambientLevels, setAmbientLevels] = useState<AmbientLevels>({
    rain: 0,
    cafe: 0,
    ocean: 0,
  });

  // Pomodoro (25m focus / 5m break) & Sleep Timer
  const [pomodoroActive, setPomodoroActive] = useState(false);
  const [pomodoroMode, setPomodoroMode] = useState<"focus" | "break">("focus");
  const [pomodoroSecondsLeft, setPomodoroSecondsLeft] = useState(25 * 60);
  const [sleepSecondsLeft, setSleepSecondsLeft] = useState<number | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const studioRef = useRef<AudioStudioEngine | null>(null);
  const onEndedRef = useRef<() => void>(() => {});
  const switchingTrackRef = useRef<boolean>(false);
  const fallbackDurationRef = useRef<number>(0);

  const syncPositionState = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !audio.src) {
      updateMediaSessionPositionState(null);
      return;
    }
    const rawDuration =
      Number.isFinite(audio.duration) && audio.duration > 0
        ? audio.duration
        : fallbackDurationRef.current;
    if (Number.isFinite(rawDuration) && rawDuration > 0) {
      updateMediaSessionPositionState({
        duration: rawDuration,
        playbackRate: audio.playbackRate || 1,
        position: audio.currentTime || 0,
      });
    }
  }, []);

  // Initialize HTML5 Audio element + Web Audio Studio Engine once on client
  useEffect(() => {
    if (typeof window === "undefined") return;
    const audio = new Audio();
    audio.crossOrigin = "anonymous";
    audio.preload = "metadata";
    audioRef.current = audio;
    studioRef.current = new AudioStudioEngine();

    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onLoadedMeta = () => {
      if (isFinite(audio.duration) && audio.duration > 0) {
        setDuration(Math.floor(audio.duration));
      }
      syncPositionState();
    };
    const onDurationChange = () => {
      if (isFinite(audio.duration) && audio.duration > 0) {
        setDuration(Math.floor(audio.duration));
      }
      syncPositionState();
    };
    const onPlay = () => {
      switchingTrackRef.current = false;
      setIsPlaying(true);
      updateMediaSessionPlaybackState("playing");
      syncPositionState();
    };
    const onPause = () => {
      if (!switchingTrackRef.current && !audio.ended) {
        setIsPlaying(false);
        updateMediaSessionPlaybackState("paused");
        syncPositionState();
      }
    };
    const onSeeked = () => {
      syncPositionState();
    };
    const onRateChange = () => {
      syncPositionState();
    };
    const onEnded = () => {
      onEndedRef.current();
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMeta);
    audio.addEventListener("durationchange", onDurationChange);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("seeked", onSeeked);
    audio.addEventListener("ratechange", onRateChange);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.pause();
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMeta);
      audio.removeEventListener("durationchange", onDurationChange);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("seeked", onSeeked);
      audio.removeEventListener("ratechange", onRateChange);
      audio.removeEventListener("ended", onEnded);
      clearMediaSession();
    };
  }, [syncPositionState]);

  // Load new song into HTML5 Audio element
  const setCurrentSong = useCallback((song: Song | null) => {
    setCurrentSongState(song);
    setCurrentTime(0);
    setDuration(song?.duration || 0);
    fallbackDurationRef.current = song?.duration || 0;
    const audio = audioRef.current;
    if (!audio) return;

    if (song?.audioUrl) {
      switchingTrackRef.current = true;
      audio.src = song.audioUrl;
      audio.load();
      AXIOS_API.INTERACTION.recordPlay(song.id).catch(() => {});
    } else {
      switchingTrackRef.current = false;
      audio.pause();
      audio.removeAttribute("src");
      updateMediaSessionPositionState(null);
    }
  }, []);

  const replayCurrentTrack = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !audio.src) {
      setIsPlaying(false);
      return;
    }
    audio.currentTime = 0;
    setCurrentTime(0);
    setIsPlaying(true);
    audio.play().catch(() => {});
    if (currentSong?.id) {
      AXIOS_API.INTERACTION.recordPlay(currentSong.id).catch(() => {});
    }
  }, [currentSong?.id]);

  const playSong = useCallback(
    (song: Song, list?: Song[]) => {
      if (list && list.length > 0) {
        setQueue(list);
      } else {
        setQueue((prev) =>
          prev.some((s) => s.id === song.id) ? prev : [song]
        );
      }
      if (currentSong?.id === song.id) {
        setIsPlaying((p) => !p);
      } else {
        setCurrentSong(song);
        setIsPlaying(true);
      }
    },
    [currentSong?.id, setCurrentSong]
  );

  // Sync play/pause with real HTML5 audio element
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong?.audioUrl) return;
    if (isPlaying) {
      studioRef.current?.attachAudioElement(audio);
      studioRef.current?.applyPreset(fxPreset, audio);
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [isPlaying, currentSong, fxPreset]);

  // Sync volume & mute
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : Math.min(Math.max(volume / 100, 0), 1);
    }
  }, [volume, isMuted]);

  // Apply FX preset live
  const setFxPreset = useCallback((preset: AudioFxPreset) => {
    setFxPresetState(preset);
    if (audioRef.current) {
      studioRef.current?.attachAudioElement(audioRef.current);
      studioRef.current?.applyPreset(preset, audioRef.current);
    }
  }, []);

  // Update Ambient Mixer live
  const setAmbientLevel = useCallback(
    (key: keyof AmbientLevels, value: number) => {
      setAmbientLevels((prev) => {
        const next = { ...prev, [key]: value };
        studioRef.current?.setAmbientLevels(next);
        return next;
      });
    },
    []
  );

  // Pomodoro countdown
  useEffect(() => {
    if (!pomodoroActive) return;
    const timer = setInterval(() => {
      setPomodoroSecondsLeft((prev) => {
        if (prev <= 1) {
          const nextMode = pomodoroMode === "focus" ? "break" : "focus";
          setPomodoroMode(nextMode);
          return nextMode === "focus" ? 25 * 60 : 5 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [pomodoroActive, pomodoroMode]);

  // Smart Sleep Timer with 30-second smooth volume fade-out
  useEffect(() => {
    if (sleepSecondsLeft === null) return;
    const timer = setInterval(() => {
      setSleepSecondsLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          setIsPlaying(false);
          setAmbientLevels({ rain: 0, cafe: 0, ocean: 0 });
          studioRef.current?.setAmbientLevels({ rain: 0, cafe: 0, ocean: 0 });
          return null;
        }
        if (prev <= 30 && audioRef.current && !isMuted) {
          const ratio = prev / 30;
          audioRef.current.volume = Math.max(0, (volume / 100) * ratio);
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [sleepSecondsLeft, volume, isMuted]);

  const togglePomodoro = useCallback(() => {
    setPomodoroActive((prev) => !prev);
  }, []);

  const resetPomodoro = useCallback(() => {
    setPomodoroActive(false);
    setPomodoroMode("focus");
    setPomodoroSecondsLeft(25 * 60);
  }, []);

  const setSleepTimerMinutes = useCallback((minutes: number | null) => {
    setSleepSecondsLeft(minutes ? minutes * 60 : null);
  }, []);

  const addToQueue = useCallback((song: Song) => {
    setQueue((prev) => [...prev, song]);
  }, []);

  const removeFromQueue = useCallback((songId: string) => {
    setQueue((prev) => prev.filter((song) => song.id !== songId));
  }, []);

  const clearQueue = useCallback(() => {
    setQueue([]);
  }, []);

  const playPause = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const advanceTrack = useCallback(
    (autoAdvance: boolean) => {
      // Repeat single track when track finishes naturally
      if (autoAdvance && repeatMode === "one") {
        replayCurrentTrack();
        return;
      }

      if (queue.length === 0) {
        if (autoAdvance) setIsPlaying(false);
        return;
      }

      const currentIndex = currentSong
        ? queue.findIndex((song) => song.id === currentSong.id)
        : -1;

      const playableIndices: number[] = [];
      queue.forEach((s, idx) => {
        if (s.audioUrl) playableIndices.push(idx);
      });

      if (playableIndices.length === 0) {
        if (autoAdvance) setIsPlaying(false);
        return;
      }

      if (isShuffled) {
        const candidates = playableIndices.filter((idx) => idx !== currentIndex);
        if (candidates.length > 0) {
          const nextIdx =
            candidates[Math.floor(Math.random() * candidates.length)];
          setCurrentSong(queue[nextIdx]);
          setIsPlaying(true);
          return;
        }
        if (repeatMode === "all") {
          replayCurrentTrack();
        } else if (autoAdvance) {
          setIsPlaying(false);
        }
        return;
      }

      // Sequential playback: pick next playable track after currentIndex
      const nextPlayable = playableIndices.find((idx) => idx > currentIndex);
      if (nextPlayable !== undefined) {
        setCurrentSong(queue[nextPlayable]);
        setIsPlaying(true);
        return;
      }

      // Reached the end of the queue
      if (repeatMode === "all") {
        const firstIdx = playableIndices[0];
        if (firstIdx === currentIndex) {
          replayCurrentTrack();
        } else {
          setCurrentSong(queue[firstIdx]);
          setIsPlaying(true);
        }
      } else {
        setIsPlaying(false);
      }
    },
    [queue, currentSong, isShuffled, repeatMode, setCurrentSong, replayCurrentTrack]
  );

  // Keep the HTMLAudioElement 'ended' listener synced with latest queue / repeat / shuffle state
  useEffect(() => {
    onEndedRef.current = () => {
      advanceTrack(true);
    };
  }, [advanceTrack]);

  const skipNext = useCallback(() => {
    advanceTrack(false);
  }, [advanceTrack]);

  const skipPrevious = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }

    if (queue.length === 0) return;
    const currentIndex = currentSong
      ? queue.findIndex((song) => song.id === currentSong.id)
      : -1;

    const playableIndices: number[] = [];
    queue.forEach((s, idx) => {
      if (s.audioUrl) playableIndices.push(idx);
    });
    if (playableIndices.length === 0) return;

    const prevPlayable = [...playableIndices]
      .reverse()
      .find((idx) => idx < currentIndex);

    if (prevPlayable !== undefined) {
      setCurrentSong(queue[prevPlayable]);
      setIsPlaying(true);
    } else if (repeatMode === "all") {
      const lastIdx = playableIndices[playableIndices.length - 1];
      if (lastIdx === currentIndex) {
        replayCurrentTrack();
      } else {
        setCurrentSong(queue[lastIdx]);
        setIsPlaying(true);
      }
    } else {
      replayCurrentTrack();
    }
  }, [queue, currentSong, repeatMode, setCurrentSong, replayCurrentTrack]);

  const seekTo = useCallback(
    (position: number) => {
      const audio = audioRef.current;
      const maxDur =
        audio && Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : fallbackDurationRef.current;
      const clamped =
        maxDur > 0 ? Math.min(Math.max(0, position), maxDur) : Math.max(0, position);

      setCurrentTime(clamped);
      if (audio && audio.src) {
        audio.currentTime = clamped;
        syncPositionState();
      }
    },
    [syncPositionState]
  );

  // ==================== WEB MEDIA SESSION API SYNC ====================

  // 1. Sync MediaMetadata (title, multi-artist credits, album, multi-size artwork) & tab title
  useEffect(() => {
    if (!currentSong) {
      updateMediaSessionMetadata(null);
      updateMediaSessionPlaybackState("none");
      updateMediaSessionPositionState(null);
      if (typeof document !== "undefined") {
        document.title = "Sublime";
      }
      return;
    }

    const artistLabel =
      currentSong.artists && currentSong.artists.length > 0
        ? currentSong.artists.map((a) => a.name).join(", ")
        : currentSong.artist || "Sublime Artist";

    updateMediaSessionMetadata({
      title: currentSong.title,
      artist: artistLabel,
      album: currentSong.album || "Sublime",
      coverUrl: currentSong.coverUrl,
    });

    syncPositionState();
  }, [currentSong, syncPositionState]);

  // 2. Sync playbackState ("none" | "playing" | "paused") & browser tab title
  useEffect(() => {
    if (!currentSong) {
      updateMediaSessionPlaybackState("none");
      if (typeof document !== "undefined") {
        document.title = "Sublime";
      }
      return;
    }

    updateMediaSessionPlaybackState(isPlaying ? "playing" : "paused");
    syncPositionState();

    if (typeof document !== "undefined") {
      const artistLabel =
        currentSong.artists && currentSong.artists.length > 0
          ? currentSong.artists.map((a) => a.name).join(", ")
          : currentSong.artist || "Sublime";
      document.title = isPlaying
        ? `${currentSong.title} • ${artistLabel} — Sublime`
        : "Sublime";
    }
  }, [currentSong, isPlaying, fxPreset, syncPositionState]);

  // 3. Register all standard W3C Media Session action handlers
  useEffect(() => {
    if (!currentSong) {
      registerMediaSessionActionHandlers({});
      return;
    }

    const playableCount = queue.filter((s) => Boolean(s.audioUrl)).length;
    const currentIndex = queue.findIndex((s) => s.id === currentSong.id);
    const hasNext =
      repeatMode === "all" ||
      (isShuffled && playableCount > 1) ||
      queue.some((s, idx) => idx > currentIndex && Boolean(s.audioUrl));

    registerMediaSessionActionHandlers({
      onPlay: () => {
        const audio = audioRef.current;
        if (!audio || !currentSong.audioUrl) return;
        setIsPlaying(true);
        studioRef.current?.attachAudioElement(audio);
        studioRef.current?.applyPreset(fxPreset, audio);
        audio.play().catch(() => {});
      },
      onPause: () => {
        const audio = audioRef.current;
        setIsPlaying(false);
        audio?.pause();
      },
      onStop: () => {
        const audio = audioRef.current;
        setIsPlaying(false);
        if (audio) {
          audio.pause();
          audio.currentTime = 0;
        }
        setCurrentTime(0);
        updateMediaSessionPlaybackState("none");
        updateMediaSessionPositionState(null);
      },
      onPreviousTrack: () => {
        skipPrevious();
      },
      onNextTrack: hasNext
        ? () => {
            skipNext();
          }
        : null,
      onSeekBackward: (offset) => {
        const audio = audioRef.current;
        const pos = audio ? audio.currentTime : 0;
        seekTo(Math.max(0, pos - offset));
      },
      onSeekForward: (offset) => {
        const audio = audioRef.current;
        const pos = audio ? audio.currentTime : 0;
        const maxDur =
          audio && Number.isFinite(audio.duration) && audio.duration > 0
            ? audio.duration
            : fallbackDurationRef.current;
        seekTo(maxDur > 0 ? Math.min(maxDur, pos + offset) : pos + offset);
      },
      onSeekTo: (seekTime, fastSeek) => {
        const audio = audioRef.current;
        const maxDur =
          audio && Number.isFinite(audio.duration) && audio.duration > 0
            ? audio.duration
            : fallbackDurationRef.current;
        const clamped =
          maxDur > 0
            ? Math.min(Math.max(0, seekTime), maxDur)
            : Math.max(0, seekTime);

        setCurrentTime(clamped);
        if (audio && audio.src) {
          if (fastSeek && typeof audio.fastSeek === "function") {
            audio.fastSeek(clamped);
          } else {
            audio.currentTime = clamped;
          }
          syncPositionState();
        }
      },
    });
  }, [
    currentSong,
    queue,
    repeatMode,
    isShuffled,
    fxPreset,
    skipNext,
    skipPrevious,
    seekTo,
    syncPositionState,
  ]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const toggleShuffle = useCallback(() => {
    setIsShuffled((prev) => !prev);
  }, []);

  const toggleRepeat = useCallback(() => {
    setRepeatMode((prev) =>
      prev === "none" ? "all" : prev === "all" ? "one" : "none"
    );
  }, []);

  const refreshLikedSongs = useCallback(async () => {
    if (!isAuthenticated) {
      setLikedSongIds(new Set());
      return;
    }
    try {
      const res = await AXIOS_API.INTERACTION.getLikedSongs();
      if (res.result?.status && res.data) {
        setLikedSongIds(new Set(res.data.map((s) => s.id)));
      }
    } catch {
      // keep existing state
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshLikedSongs();
  }, [refreshLikedSongs]);

  const isSongLiked = useCallback(
    (songId?: string) => Boolean(songId && likedSongIds.has(songId)),
    [likedSongIds]
  );

  const toggleSongLike = useCallback(
    async (songId: string): Promise<boolean> => {
      if (!isAuthenticated) return false;
      const wasLiked = likedSongIds.has(songId);
      const optimistic = !wasLiked;

      setLikedSongIds((prev) => {
        const next = new Set(prev);
        if (optimistic) next.add(songId);
        else next.delete(songId);
        return next;
      });
      setCurrentSongState((prev) =>
        prev && prev.id === songId ? { ...prev, isLiked: optimistic } : prev
      );

      try {
        const res = await AXIOS_API.INTERACTION.toggleLike(songId);
        if (res.result?.status && res.data) {
          const confirmed = res.data.liked;
          setLikedSongIds((prev) => {
            const next = new Set(prev);
            if (confirmed) next.add(songId);
            else next.delete(songId);
            return next;
          });
          setCurrentSongState((prev) =>
            prev && prev.id === songId ? { ...prev, isLiked: confirmed } : prev
          );
          return confirmed;
        }
      } catch {
        // revert on error
        setLikedSongIds((prev) => {
          const next = new Set(prev);
          if (wasLiked) next.add(songId);
          else next.delete(songId);
          return next;
        });
      }
      return wasLiked;
    },
    [isAuthenticated, likedSongIds]
  );

  const toggleLike = useCallback(() => {
    if (!currentSong) return;
    toggleSongLike(currentSong.id);
  }, [currentSong, toggleSongLike]);

  const resolvedCurrentSong = currentSong
    ? { ...currentSong, isLiked: likedSongIds.has(currentSong.id) }
    : null;

  return (
    <MusicPlayerContext.Provider
      value={{
        currentSong: resolvedCurrentSong,
        setCurrentSong,
        isPlaying,
        setIsPlaying,
        currentTime,
        duration: duration || currentSong?.duration || 0,
        volume,
        setVolume,
        isMuted,
        setIsMuted,
        isShuffled,
        setIsShuffled,
        repeatMode,
        setRepeatMode,
        queue,
        setQueue,
        addToQueue,
        removeFromQueue,
        clearQueue,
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
        likedSongIds,
        likedCount: likedSongIds.size,
        isSongLiked,
        toggleSongLike,
        refreshLikedSongs,
        playSong,
        playPause,
        skipNext,
        skipPrevious,
        seekTo,
        toggleMute,
        toggleShuffle,
        toggleRepeat,
        toggleLike,
      }}
    >
      {children}
    </MusicPlayerContext.Provider>
  );
}

export function useMusicPlayer() {
  const context = useContext(MusicPlayerContext);
  if (context === undefined) {
    throw new Error("useMusicPlayer must be used within a MusicPlayerProvider");
  }
  return context;
}
