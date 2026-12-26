import axiosHelper from "./api.config";

export interface RegisterFormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  agreeToTerms: boolean;
  role: "user" | "artist";
  stageName?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  stageName?: string | null;
  avatar?: string | null;
  bio?: string | null;
  location?: string | null;
  email: string;
  role: "USER" | "ARTIST" | "ADMIN";
  status: number; // 0=PENDING, 1=ACTIVE, 2=INACTIVE
  totalSongs?: number;
  followerCount?: number;
  likedCount?: number;
  playlistCount?: number;
  followingCount?: number;
  createdDate?: string;
  updatedDate?: string;
}

export interface AdminUserDetail extends AuthUser {
  stats?: {
    totalSongs?: number;
    approvedSongs?: number;
    pendingSongs?: number;
    rejectedSongs?: number;
    totalAlbums?: number;
    followerCount?: number;
    likedSongsCount?: number;
    playlistCount?: number;
    followingCount?: number;
    recentPlaysCount?: number;
  };
  songs?: Array<{
    id: string;
    name: string;
    avatar?: string | null;
    duration: number;
    status: number;
    releaseDate?: string | null;
    createdDate?: string;
  }>;
  albums?: Array<{
    id: string;
    name: string;
    avatar?: string | null;
    totalTrack: number;
    recordLabel?: string | null;
    status: number;
    createdDate?: string;
  }>;
  playlists?: Array<{
    id: string;
    name: string;
    avatar?: string | null;
    makePublic: boolean;
    createdDate?: string;
  }>;
  likedSongs?: Array<{
    id: string;
    name: string;
    avatar?: string | null;
    duration: number;
    likedAt?: string;
  }>;
  followingArtists?: Array<{
    id: string;
    stageName?: string | null;
    firstName: string;
    lastName: string;
    avatar?: string | null;
    email: string;
  }>;
  recentSongs?: Array<{
    id: string;
    name: string;
    avatar?: string | null;
    duration: number;
    playedAt?: string;
  }>;
}

export interface GenreItem {
  id: string;
  name: string;
  color: string;
  description?: string;
  status?: number;
  songCount: number;
  createdDate?: string;
  updatedDate?: string;
}

export interface GenrePayload {
  name: string;
  color?: string;
  description?: string;
}

export interface SongItem {
  id: string;
  name: string;
  audio: string;
  avatar?: string | null;
  duration: number;
  description?: string;
  lyrics?: string;
  releaseDate?: string;
  status: number; // 0=PENDING, 1=APPROVED, 2=REJECTED
  artistId?: string;
  artistName: string;
  genreId?: string;
  genreName?: string;
  albumId?: string;
  albumName?: string;
  createdDate?: string;
}

export interface CreateSongPayload {
  name: string;
  audio: string;
  avatar?: string;
  duration?: number;
  albumId?: string;
  genreId?: string;
  description?: string;
  lyrics?: string;
  releaseDate?: string;
}

export interface ApiResult {
  responseCode: string;
  status: boolean;
  responseMessage: string;
}

export interface ApiResponse<T> {
  result: ApiResult;
  data: T | null;
}

export interface AuthPayload {
  accessToken?: string | null;
  refreshToken?: string | null;
  expiresIn?: number;
  token: string | null;
  user: AuthUser;
}

export interface CloudinarySignaturePayload {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  resourceType: "image" | "video";
  uploadUrl: string;
}

const AUTH = {
  register: async (data: RegisterFormData) => {
    const res = await axiosHelper().post<ApiResponse<AuthPayload>>(
      "/api/auth/register",
      data
    );
    return res.data;
  },
  login: async (data: LoginPayload) => {
    const res = await axiosHelper().post<ApiResponse<AuthPayload>>(
      "/api/auth/login",
      data
    );
    return res.data;
  },
  adminLogin: async (data: LoginPayload) => {
    const res = await axiosHelper().post<ApiResponse<AuthPayload>>(
      "/api/auth/admin/login",
      data
    );
    return res.data;
  },
  me: async () => {
    const res = await axiosHelper().get<ApiResponse<AuthUser>>("/api/auth/me");
    return res.data;
  },
  refresh: async (refreshToken: string) => {
    const res = await axiosHelper().post<ApiResponse<AuthPayload>>(
      "/api/auth/refresh",
      { refreshToken }
    );
    return res.data;
  },
  logout: async () => {
    const res = await axiosHelper().post<ApiResponse<{ loggedOut: boolean }>>(
      "/api/auth/logout"
    );
    return res.data;
  },
  forgotPassword: async (email: string) => {
    const res = await axiosHelper().post<ApiResponse<{ email: string; sent: boolean }>>(
      "/api/auth/forgot-password",
      { email }
    );
    return res.data;
  },
  resetPassword: async (email: string, otp: string, newPassword: string) => {
    const res = await axiosHelper().post<ApiResponse<{ reset: boolean }>>(
      "/api/auth/reset-password",
      { email, otp, newPassword }
    );
    return res.data;
  },
};

export type MediaUploadType = "song" | "song-avatar" | "user-avatar";

const MEDIA = {
  getUploadSignature: async (mediaType: MediaUploadType) => {
    const res = await axiosHelper().post<ApiResponse<CloudinarySignaturePayload>>(
      `/api/media/upload-signature?mediaType=${mediaType}`
    );
    return res.data;
  },
  delete: async (publicId: string, mediaType: MediaUploadType = "user-avatar") => {
    const res = await axiosHelper().delete<ApiResponse<unknown>>(
      `/api/media?publicId=${encodeURIComponent(publicId)}&mediaType=${mediaType}`
    );
    return res.data;
  },
};

const GENRE = {
  getAll: async () => {
    const res = await axiosHelper().get<ApiResponse<GenreItem[]>>("/api/genres");
    return res.data;
  },
  get: async (id: string) => {
    const res = await axiosHelper().get<ApiResponse<GenreItem>>(`/api/genres/${id}`);
    return res.data;
  },
  create: async (data: GenrePayload) => {
    const res = await axiosHelper().post<ApiResponse<GenreItem>>(
      "/api/admin/genres",
      data
    );
    return res.data;
  },
  update: async (id: string, data: GenrePayload) => {
    const res = await axiosHelper().put<ApiResponse<GenreItem>>(
      `/api/admin/genres/${id}`,
      data
    );
    return res.data;
  },
  delete: async (id: string) => {
    const res = await axiosHelper().delete<ApiResponse<string>>(
      `/api/admin/genres/${id}`
    );
    return res.data;
  },
};

const ADMIN_USER = {
  getAll: async (params?: { role?: string; status?: number }) => {
    const query = new URLSearchParams();
    if (params?.role) query.set("role", params.role);
    if (params?.status !== undefined) query.set("status", String(params.status));
    const qs = query.toString() ? `?${query.toString()}` : "";
    const res = await axiosHelper().get<ApiResponse<AuthUser[]>>(
      `/api/admin/users${qs}`
    );
    return res.data;
  },
  getDetail: async (id: string) => {
    const res = await axiosHelper().get<ApiResponse<AdminUserDetail>>(
      `/api/admin/users/${id}/detail`
    );
    return res.data;
  },
  updateStatus: async (id: string, status: 0 | 1 | 2) => {
    const res = await axiosHelper().patch<ApiResponse<AuthUser>>(
      `/api/admin/users/${id}/status?status=${status}`
    );
    return res.data;
  },
  delete: async (id: string) => {
    const res = await axiosHelper().delete<ApiResponse<string>>(
      `/api/admin/users/${id}`
    );
    return res.data;
  },
};

const SONG = {
  getPublicApproved: async () => {
    const res = await axiosHelper().get<ApiResponse<SongItem[]>>("/api/songs");
    return res.data;
  },
  createByArtist: async (data: CreateSongPayload) => {
    const res = await axiosHelper().post<ApiResponse<SongItem>>(
      "/api/artist/songs",
      data
    );
    return res.data;
  },
  getMySongs: async () => {
    const res = await axiosHelper().get<ApiResponse<SongItem[]>>(
      "/api/artist/songs/my"
    );
    return res.data;
  },
  updateByArtist: async (id: string, data: Partial<CreateSongPayload>) => {
    const res = await axiosHelper().put<ApiResponse<SongItem>>(
      `/api/artist/songs/${id}`,
      data
    );
    return res.data;
  },
  deleteByArtist: async (id: string) => {
    const res = await axiosHelper().delete<ApiResponse<string>>(
      `/api/artist/songs/${id}`
    );
    return res.data;
  },
  getAllForAdmin: async (status?: number) => {
    const qs = status !== undefined ? `?status=${status}` : "";
    const res = await axiosHelper().get<ApiResponse<SongItem[]>>(
      `/api/admin/songs${qs}`
    );
    return res.data;
  },
  updateStatusByAdmin: async (id: string, status: 0 | 1 | 2) => {
    const res = await axiosHelper().patch<ApiResponse<SongItem>>(
      `/api/admin/songs/${id}/status?status=${status}`
    );
    return res.data;
  },
  deleteByAdmin: async (id: string) => {
    const res = await axiosHelper().delete<ApiResponse<string>>(
      `/api/admin/songs/${id}`
    );
    return res.data;
  },
};

export interface SongMomentItem {
  id: string;
  timestampSeconds: number;
  content: string;
  emoji: string;
  userName: string;
  createdDate?: string;
}

export interface SoundDnaPayload {
  userName: string;
  likedCount: number;
  recentPlaysCount: number;
  followingCount: number;
  topGenres: Record<string, number>;
}

const INTERACTION = {
  toggleLike: async (songId: string) => {
    const res = await axiosHelper().post<ApiResponse<{ songId: string; liked: boolean }>>(
      `/api/songs/${songId}/like`
    );
    return res.data;
  },
  getLikedSongs: async () => {
    const res = await axiosHelper().get<ApiResponse<SongItem[]>>("/api/user/liked-songs");
    return res.data;
  },
  toggleFollow: async (artistId: string) => {
    const res = await axiosHelper().post<ApiResponse<{ artistId: string; following: boolean; followerCount: number }>>(
      `/api/artists/${artistId}/follow`
    );
    return res.data;
  },
  getMoments: async (songId: string) => {
    const res = await axiosHelper().get<ApiResponse<SongMomentItem[]>>(
      `/api/songs/${songId}/moments`
    );
    return res.data;
  },
  addMoment: async (songId: string, timestampSeconds: number, content: string, emoji = "🔥") => {
    const res = await axiosHelper().post<ApiResponse<SongMomentItem>>(
      `/api/songs/${songId}/moments`,
      { timestampSeconds, content, emoji }
    );
    return res.data;
  },
  recordPlay: async (songId: string) => {
    const res = await axiosHelper().post<ApiResponse<{ songId: string; recorded: boolean }>>(
      `/api/songs/${songId}/play`
    );
    return res.data;
  },
  search: async (q: string) => {
    const res = await axiosHelper().get<ApiResponse<{ songs: SongItem[]; artists: any[]; genres: GenreItem[] }>>(
      `/api/search?q=${encodeURIComponent(q)}`
    );
    return res.data;
  },
  moodPlaylist: async (prompt: string) => {
    const res = await axiosHelper().get<ApiResponse<{ prompt: string; title: string; tracks: SongItem[] }>>(
      `/api/songs/mood?prompt=${encodeURIComponent(prompt)}`
    );
    return res.data;
  },
  getSoundDna: async () => {
    const res = await axiosHelper().get<ApiResponse<SoundDnaPayload>>("/api/user/sound-dna");
    return res.data;
  },
  updateProfile: async (payload: Partial<AuthUser> & { avatar?: string }) => {
    const res = await axiosHelper().put<ApiResponse<AuthUser>>("/api/user/profile", payload);
    return res.data;
  },
};

export interface AdminEmailPayload {
  to: string;
  subject: string;
  badge: string;
  headline: string;
  message: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

const ADMIN_EMAIL = {
  send: async (payload: AdminEmailPayload) => {
    const res = await axiosHelper().post<ApiResponse<{ sent: boolean; id: string; to: string }>>(
      "/api/admin/emails/send",
      payload
    );
    return res.data;
  },
};

const USER = ADMIN_USER;
const ALBUM = {};
const ARTIST = {};
const PLAYLIST = {};
const PLAYLIST_SONG = {};

export const AXIOS_API = {
  AUTH,
  MEDIA,
  GENRE,
  ADMIN_USER,
  ADMIN_EMAIL,
  SONG,
  INTERACTION,
  USER,
  ALBUM,
  ARTIST,
  PLAYLIST,
  PLAYLIST_SONG,
};
