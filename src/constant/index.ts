// API Configuration
export const API_CONFIG = {
  BASE_URL: (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8903"
  ).replace(/\/+$/, ""),
  TIMEOUT: 60000,
  RETRY_ATTEMPTS: 2,
  RETRY_DELAY_MS: 2500,
};

// User Roles
export const USER_ROLES = {
  ADMIN: "ADMIN",
  ARTIST: "ARTIST",
  USER: "USER",
} as const;

// Song Status
export const SONG_STATUS = {
  WAIT: "Wait",
  ACTIVATE: "Activate",
  SHUTDOWN: "ShutDown",
};

// File Upload Limits
export const FILE_LIMITS = {
  IMAGE_MAX_SIZE: 10 * 1024 * 1024,
  AUDIO_MAX_SIZE: Number.POSITIVE_INFINITY,
  ALLOWED_IMAGE_TYPES: ["image/jpeg", "image/png", "image/gif", "image/webp"],
  ALLOWED_AUDIO_TYPES: [
    "audio/mpeg",
    "audio/wav",
    "audio/ogg",
    "audio/flac",
    "audio/mp4",
    "audio/x-m4a",
  ],
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 5,
  DEFAULT_PAGE: 1,
};

// Local Storage Keys
export const STORAGE_KEYS = {
  ACCOUNT: "sublime_account",
  TOKEN: "sublime_token",
  REFRESH_TOKEN: "sublime_refresh_token",
};
