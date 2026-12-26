/**
 * W3C Web Media Session API integration for Sublime.
 * Enables native OS & hardware media controls:
 * - Windows SMTC / Lock Screen / Taskbar Media Flyout
 * - macOS Now Playing / Control Center / Touch Bar
 * - Android & iOS Lock Screen / Notification Shade
 * - Chrome / Edge Global Media Controls & Bluetooth / Keyboard Media Keys
 */

export interface MediaSessionTrackInfo {
  title: string;
  artist: string;
  album?: string;
  coverUrl?: string | null;
}

export interface MediaSessionPositionInfo {
  duration: number;
  playbackRate?: number;
  position: number;
}

export interface MediaSessionActionHandlers {
  onPlay?: () => void;
  onPause?: () => void;
  onStop?: () => void;
  onPreviousTrack?: (() => void) | null;
  onNextTrack?: (() => void) | null;
  onSeekBackward?: (seekOffset: number) => void;
  onSeekForward?: (seekOffset: number) => void;
  onSeekTo?: (seekTime: number, fastSeek?: boolean) => void;
}

const ARTWORK_SIZES = [96, 128, 192, 256, 384, 512] as const;

const AUDIO_ACTIONS: MediaSessionAction[] = [
  "play",
  "pause",
  "stop",
  "previoustrack",
  "nexttrack",
  "seekbackward",
  "seekforward",
  "seekto",
];

export function isMediaSessionSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof navigator !== "undefined" &&
    "mediaSession" in navigator
  );
}

function resolveAbsoluteUrl(url: string): string {
  try {
    return new URL(url, window.location.origin).href;
  } catch {
    return url;
  }
}

function inferImageMimeType(url: string): string {
  const clean = url.split("?")[0].toLowerCase();
  if (clean.endsWith(".jpg") || clean.endsWith(".jpeg")) return "image/jpeg";
  if (clean.endsWith(".webp")) return "image/webp";
  if (clean.endsWith(".gif")) return "image/gif";
  if (clean.endsWith(".avif")) return "image/avif";
  return "image/png";
}

/**
 * Builds a spec-compliant multi-resolution MediaImage[] array.
 * - For Cloudinary-hosted cover art, generates exact square PNG transforms (96..512)
 *   for optimal rendering in Windows SMTC, macOS Now Playing, and mobile lock screens.
 * - Falls back cleanly to direct cover URL or Sublime's app icon (/logo.png).
 */
export function buildMediaArtwork(coverUrl?: string | null): MediaImage[] {
  if (typeof window === "undefined") return [];

  const trimmed = coverUrl?.trim();
  if (trimmed) {
    const absUrl = resolveAbsoluteUrl(trimmed);

    // Cloudinary dynamic square PNG transforms for crisp OS artwork at every size
    if (
      absUrl.includes("res.cloudinary.com") &&
      absUrl.includes("/image/upload/")
    ) {
      return ARTWORK_SIZES.map((size) => ({
        src: absUrl.replace(
          "/image/upload/",
          `/image/upload/c_fill,w_${size},h_${size},f_png,q_auto/`
        ),
        sizes: `${size}x${size}`,
        type: "image/png",
      }));
    }

    const mime = inferImageMimeType(absUrl);
    return ARTWORK_SIZES.map((size) => ({
      src: absUrl,
      sizes: `${size}x${size}`,
      type: mime,
    }));
  }

  const fallbackLogo = resolveAbsoluteUrl("/logo.png");
  return ARTWORK_SIZES.map((size) => ({
    src: fallbackLogo,
    sizes: `${size}x${size}`,
    type: "image/png",
  }));
}

export function updateMediaSessionMetadata(
  track: MediaSessionTrackInfo | null
): void {
  if (!isMediaSessionSupported()) return;

  try {
    if (!track) {
      navigator.mediaSession.metadata = null;
      return;
    }

    if (typeof MediaMetadata === "undefined") return;

    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title?.trim() || "Unknown Track",
      artist: track.artist?.trim() || "Sublime Artist",
      album: track.album?.trim() || "Sublime",
      artwork: buildMediaArtwork(track.coverUrl),
    });
  } catch {
    // Gracefully ignore in browsers with partial MediaMetadata support
  }
}

export function updateMediaSessionPlaybackState(
  state: MediaSessionPlaybackState
): void {
  if (!isMediaSessionSupported()) return;
  try {
    navigator.mediaSession.playbackState = state;
  } catch {
    // Ignore unsupported assignment
  }
}

/**
 * Updates the OS/browser media timeline scrubber strictly respecting W3C invariants:
 * - duration must be finite & > 0
 * - playbackRate must be finite & > 0
 * - 0 <= position <= duration
 */
export function updateMediaSessionPositionState(
  state: MediaSessionPositionInfo | null
): void {
  if (
    !isMediaSessionSupported() ||
    typeof navigator.mediaSession.setPositionState !== "function"
  ) {
    return;
  }

  try {
    if (!state) {
      navigator.mediaSession.setPositionState();
      return;
    }

    const { duration, position, playbackRate = 1 } = state;
    if (!Number.isFinite(duration) || duration <= 0) {
      return;
    }

    const safeRate =
      Number.isFinite(playbackRate) && playbackRate > 0 ? playbackRate : 1;
    const safePosition = Number.isFinite(position)
      ? Math.min(Math.max(0, position), duration)
      : 0;

    navigator.mediaSession.setPositionState({
      duration,
      playbackRate: safeRate,
      position: safePosition,
    });
  } catch {
    // Some browsers throw TypeError for transient metadata states
  }
}

function safeSetActionHandler(
  action: MediaSessionAction,
  handler: MediaSessionActionHandler | null
): void {
  if (!isMediaSessionSupported()) return;
  try {
    navigator.mediaSession.setActionHandler(action, handler);
  } catch {
    // Action not supported by this browser/platform (per W3C spec)
  }
}

export function registerMediaSessionActionHandlers(
  handlers: MediaSessionActionHandlers
): void {
  if (!isMediaSessionSupported()) return;

  safeSetActionHandler(
    "play",
    handlers.onPlay ? () => handlers.onPlay?.() : null
  );
  safeSetActionHandler(
    "pause",
    handlers.onPause ? () => handlers.onPause?.() : null
  );
  safeSetActionHandler(
    "stop",
    handlers.onStop ? () => handlers.onStop?.() : null
  );
  safeSetActionHandler(
    "previoustrack",
    handlers.onPreviousTrack ? () => handlers.onPreviousTrack?.() : null
  );
  safeSetActionHandler(
    "nexttrack",
    handlers.onNextTrack ? () => handlers.onNextTrack?.() : null
  );
  safeSetActionHandler(
    "seekbackward",
    handlers.onSeekBackward
      ? (details) => {
          const offset =
            details?.seekOffset && Number.isFinite(details.seekOffset)
              ? details.seekOffset
              : 10;
          handlers.onSeekBackward?.(offset);
        }
      : null
  );
  safeSetActionHandler(
    "seekforward",
    handlers.onSeekForward
      ? (details) => {
          const offset =
            details?.seekOffset && Number.isFinite(details.seekOffset)
              ? details.seekOffset
              : 10;
          handlers.onSeekForward?.(offset);
        }
      : null
  );
  safeSetActionHandler(
    "seekto",
    handlers.onSeekTo
      ? (details) => {
          if (
            details &&
            typeof details.seekTime === "number" &&
            Number.isFinite(details.seekTime)
          ) {
            handlers.onSeekTo?.(details.seekTime, Boolean(details.fastSeek));
          }
        }
      : null
  );
}

export function clearMediaSession(): void {
  if (!isMediaSessionSupported()) return;
  updateMediaSessionMetadata(null);
  updateMediaSessionPlaybackState("none");
  updateMediaSessionPositionState(null);
  for (const action of AUDIO_ACTIONS) {
    safeSetActionHandler(action, null);
  }
}
