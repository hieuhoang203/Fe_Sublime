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

export interface ArtistCredit {
  id: string;
  name: string;
  avatar?: string | null;
  artistRole: "MAIN" | "FEAT";
  inviteStatus?: number; // 0=PENDING, 1=ACCEPTED, 2=DECLINED
}

export interface ArtistDirectoryItem {
  id: string;
  name: string;
  stageName?: string | null;
  avatar?: string | null;
  followers: number;
}

export interface CollaborationInviteItem {
  ownId: string;
  songId: string;
  songName: string;
  songAvatar?: string | null;
  audio?: string;
  duration: number;
  songStatus: number;
  invitedById?: string | null;
  invitedByName: string;
  invitedByAvatar?: string | null;
  createdDate?: string;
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
  artists?: ArtistCredit[];
  pendingCollaborators?: ArtistCredit[];
  isMainArtist?: boolean;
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
  collaboratorIds?: string[];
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

export type MediaUploadType =
  | "song"
  | "song-avatar"
  | "album-avatar"
  | "playlist-avatar"
  | "user-avatar";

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
  getAll: async (q?: string) => {
    const qs = q?.trim() ? `?q=${encodeURIComponent(q.trim())}` : "";
    const res = await axiosHelper().get<ApiResponse<GenreItem[]>>(`/api/genres${qs}`);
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
  getAll: async (params?: { role?: string; status?: number; q?: string }) => {
    const query = new URLSearchParams();
    if (params?.role) query.set("role", params.role);
    if (params?.status !== undefined) query.set("status", String(params.status));
    if (params?.q?.trim()) query.set("q", params.q.trim());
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
  getPublicApproved: async (q?: string) => {
    const qs = q?.trim() ? `?q=${encodeURIComponent(q.trim())}` : "";
    const res = await axiosHelper().get<ApiResponse<SongItem[]>>(`/api/songs${qs}`);
    return res.data;
  },
  createByArtist: async (data: CreateSongPayload) => {
    const res = await axiosHelper().post<ApiResponse<SongItem>>(
      "/api/artist/songs",
      data
    );
    return res.data;
  },
  getMySongs: async (q?: string) => {
    const qs = q?.trim() ? `?q=${encodeURIComponent(q.trim())}` : "";
    const res = await axiosHelper().get<ApiResponse<SongItem[]>>(
      `/api/artist/songs/my${qs}`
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
  getAllForAdmin: async (status?: number, q?: string) => {
    const params = new URLSearchParams();
    if (status !== undefined) params.set("status", String(status));
    if (q?.trim()) params.set("q", q.trim());
    const qs = params.toString() ? `?${params.toString()}` : "";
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
  getPendingCollaborations: async () => {
    const res = await axiosHelper().get<ApiResponse<CollaborationInviteItem[]>>(
      "/api/artist/collaborations/pending"
    );
    return res.data;
  },
  respondCollaboration: async (songId: string, accept: boolean) => {
    const res = await axiosHelper().post<
      ApiResponse<{ songId: string; accepted: boolean }>
    >(`/api/artist/collaborations/${songId}/respond`, { accept });
    return res.data;
  },
  leaveCollaboration: async (songId: string) => {
    const res = await axiosHelper().delete<
      ApiResponse<{ songId: string; left: boolean }>
    >(`/api/artist/collaborations/${songId}/leave`);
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
  peakListeningHour?: string | null;
  totalListeningMinutes?: number;
  topGenres: Record<string, number>;
}

export interface AlbumItem {
  id: string;
  title: string;
  name?: string;
  artistId?: string | null;
  artist: string;
  coverImage?: string | null;
  avatar?: string | null;
  releaseDate?: string | null;
  genres: string[];
  genre: string;
  description?: string;
  totalTracks: number;
  durationSeconds?: number;
  duration: string;
  status: "draft" | "published" | "archived";
  statusCode?: number;
  label?: string;
  copyright?: string;
  language?: string;
  explicit?: boolean;
  tags?: string[];
  plays: number;
  createdDate?: string;
  updatedDate?: string;
}

export interface AlbumPayload {
  title: string;
  artist?: string;
  artistId?: string;
  releaseDate?: string;
  genres?: string[];
  genre?: string;
  description?: string;
  coverImage?: string;
  totalTracks?: number;
  duration?: string;
  status?: "draft" | "published" | "archived";
  label?: string;
  copyright?: string;
  language?: string;
  explicit?: boolean;
  tags?: string[];
}

export interface PlaylistSongItem {
  id: string;
  title: string;
  name: string;
  artist: string;
  artistId?: string | null;
  artists?: ArtistCredit[];
  album: string;
  duration: number;
  audioUrl?: string;
  coverUrl?: string | null;
  genre?: string | null;
  lyrics?: string | null;
  releaseDate?: string | null;
  addedAt?: string;
  isLiked?: boolean;
}

export interface PlaylistItem {
  id: string;
  name: string;
  description?: string;
  coverImage?: string | null;
  avatar?: string | null;
  isPublic: boolean;
  isCollaborative: boolean;
  tags?: string[];
  songCount: number;
  durationSeconds?: number;
  duration: string;
  ownerId?: string | null;
  owner: string;
  isOwner?: boolean;
  createdAt?: string;
  updatedAt?: string;
  songs?: PlaylistSongItem[];
}

export interface PlaylistPayload {
  name: string;
  description?: string;
  coverImage?: string;
  isPublic?: boolean;
  isCollaborative?: boolean;
  tags?: string[];
}

export interface UserLibraryPayload {
  playlists: Array<{
    id: string;
    name: string;
    description?: string;
    coverImage?: string | null;
    isPublic: boolean;
    songCount: number;
    createdAt?: string;
  }>;
  artists: Array<{
    id: string;
    name: string;
    avatar?: string | null;
    followers: number;
  }>;
  albums: Array<{
    id: string;
    name: string;
    artistId?: string | null;
    artist: string;
    coverImage?: string | null;
    releaseDate?: string | null;
    totalTracks: number;
  }>;
  songs: SongItem[];
}

export interface ArtistAnalyticsPayload {
  totalPlays: number;
  followers: number;
  totalLikes: number;
  totalSongs: number;
  publishedSongs: number;
  pendingSongs: number;
  totalAlbums: number;
  monthlyData: Array<{
    month: string;
    yearMonth: string;
    plays: number;
  }>;
  topSongs: Array<{
    id: string;
    title: string;
    avatar?: string | null;
    audioUrl?: string;
    duration: number;
    status: number;
    plays: number;
    likes: number;
  }>;
  listeningHours: Array<{
    label: string;
    plays: number;
    percentage: number;
  }>;
  genreBreakdown: Record<string, number>;
}

export interface SearchAllPayload {
  songs: SongItem[];
  artists: ArtistDirectoryItem[];
  albums: Array<{
    id: string;
    title: string;
    artistId?: string | null;
    artist: string;
    coverImage?: string | null;
    releaseDate?: string | null;
    totalTracks: number;
  }>;
  playlists: Array<{
    id: string;
    name: string;
    description?: string;
    coverImage?: string | null;
    owner: string;
    songCount: number;
  }>;
  genres: GenreItem[];
}

const INTERACTION = {
  toggleLike: async (songId: string) => {
    const res = await axiosHelper().post<ApiResponse<{ songId: string; liked: boolean }>>(
      `/api/songs/${songId}/like`
    );
    return res.data;
  },
  getLikedSongs: async (q?: string) => {
    const qs = q?.trim() ? `?q=${encodeURIComponent(q.trim())}` : "";
    const res = await axiosHelper().get<ApiResponse<SongItem[]>>(`/api/user/liked-songs${qs}`);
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
  search: async (q: string, saveHistory = false) => {
    const res = await axiosHelper().get<ApiResponse<SearchAllPayload>>(
      `/api/search?q=${encodeURIComponent(q)}&saveHistory=${saveHistory}`
    );
    return res.data;
  },
  getRecentSearches: async () => {
    const res = await axiosHelper().get<ApiResponse<string[]>>("/api/search/recent");
    return res.data;
  },
  clearRecentSearches: async () => {
    const res = await axiosHelper().delete<ApiResponse<{ cleared: boolean }>>("/api/search/recent");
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
  getLibrary: async () => {
    const res = await axiosHelper().get<ApiResponse<UserLibraryPayload>>("/api/user/library");
    return res.data;
  },
  updateProfile: async (payload: Partial<AuthUser> & { avatar?: string }) => {
    const res = await axiosHelper().put<ApiResponse<AuthUser>>("/api/user/profile", payload);
    return res.data;
  },
};

export interface ArtistDetailPayload {
  id: string;
  name: string;
  stageName?: string | null;
  firstName?: string;
  lastName?: string;
  avatar?: string | null;
  bio?: string | null;
  location?: string | null;
  followerCount: number;
  isFollowing: boolean;
  totalPlays: number;
  totalSongs: number;
  totalAlbums: number;
  songs: Array<SongItem & { playCount?: number; isLiked?: boolean }>;
  albums: Array<{
    id: string;
    title: string;
    coverImage?: string | null;
    releaseDate?: string | null;
    totalTracks: number;
    durationSeconds: number;
    description?: string | null;
  }>;
  collaborators: ArtistDirectoryItem[];
}

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string;
  sectionRoute?: string;
  imageUrl?: string | null;
  isRead: boolean;
  createdDate?: string;
  actorId?: string | null;
  actorName?: string;
  actorAvatar?: string | null;
}

export interface NotificationsPayload {
  items: NotificationItem[];
  unreadCount: number;
  unreadByType?: Record<string, number>;
  unreadByRoute?: Record<string, number>;
  fcmReady?: boolean;
}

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

export interface AlbumDetailPayload extends AlbumItem {
  songs: Array<SongItem & { playCount?: number; isLiked?: boolean }>;
}

const ALBUM = {
  getPublic: async () => {
    const res = await axiosHelper().get<ApiResponse<AlbumItem[]>>("/api/albums");
    return res.data;
  },
  getDetail: async (id: string) => {
    const res = await axiosHelper().get<ApiResponse<AlbumDetailPayload>>(`/api/albums/${id}`);
    return res.data;
  },
  getMyAlbums: async (q?: string) => {
    const qs = q?.trim() ? `?q=${encodeURIComponent(q.trim())}` : "";
    const res = await axiosHelper().get<ApiResponse<AlbumItem[]>>(`/api/artist/albums/my${qs}`);
    return res.data;
  },
  createByArtist: async (data: AlbumPayload) => {
    const res = await axiosHelper().post<ApiResponse<AlbumItem>>("/api/artist/albums", data);
    return res.data;
  },
  updateByArtist: async (id: string, data: Partial<AlbumPayload>) => {
    const res = await axiosHelper().put<ApiResponse<AlbumItem>>(`/api/artist/albums/${id}`, data);
    return res.data;
  },
  deleteByArtist: async (id: string) => {
    const res = await axiosHelper().delete<ApiResponse<string>>(`/api/artist/albums/${id}`);
    return res.data;
  },
  getAllForAdmin: async (q?: string) => {
    const qs = q?.trim() ? `?q=${encodeURIComponent(q.trim())}` : "";
    const res = await axiosHelper().get<ApiResponse<AlbumItem[]>>(`/api/admin/albums${qs}`);
    return res.data;
  },
  createByAdmin: async (data: AlbumPayload) => {
    const res = await axiosHelper().post<ApiResponse<AlbumItem>>("/api/admin/albums", data);
    return res.data;
  },
  updateByAdmin: async (id: string, data: Partial<AlbumPayload>) => {
    const res = await axiosHelper().put<ApiResponse<AlbumItem>>(`/api/admin/albums/${id}`, data);
    return res.data;
  },
  updateStatusByAdmin: async (id: string, status: "draft" | "published" | "archived") => {
    const res = await axiosHelper().patch<ApiResponse<AlbumItem>>(
      `/api/admin/albums/${id}/status?status=${status}`
    );
    return res.data;
  },
  deleteByAdmin: async (id: string) => {
    const res = await axiosHelper().delete<ApiResponse<string>>(`/api/admin/albums/${id}`);
    return res.data;
  },
};

const ARTIST = {
  getAll: async (q?: string) => {
    const qs = q ? `?q=${encodeURIComponent(q)}` : "";
    const res = await axiosHelper().get<ApiResponse<ArtistDirectoryItem[]>>(
      `/api/artists${qs}`
    );
    return res.data;
  },
  getDetail: async (id: string) => {
    const res = await axiosHelper().get<ApiResponse<ArtistDetailPayload>>(
      `/api/artists/${id}`
    );
    return res.data;
  },
  getAnalytics: async () => {
    const res = await axiosHelper().get<ApiResponse<ArtistAnalyticsPayload>>("/api/artist/analytics");
    return res.data;
  },
};

const PLAYLIST = {
  getMyPlaylists: async (q?: string) => {
    const qs = q?.trim() ? `?q=${encodeURIComponent(q.trim())}` : "";
    const res = await axiosHelper().get<ApiResponse<PlaylistItem[]>>(`/api/user/playlists${qs}`);
    return res.data;
  },
  getDetail: async (id: string) => {
    const res = await axiosHelper().get<ApiResponse<PlaylistItem>>(`/api/playlists/${id}`);
    return res.data;
  },
  create: async (data: PlaylistPayload) => {
    const res = await axiosHelper().post<ApiResponse<PlaylistItem>>("/api/user/playlists", data);
    return res.data;
  },
  update: async (id: string, data: Partial<PlaylistPayload>) => {
    const res = await axiosHelper().put<ApiResponse<PlaylistItem>>(`/api/user/playlists/${id}`, data);
    return res.data;
  },
  delete: async (id: string) => {
    const res = await axiosHelper().delete<ApiResponse<string>>(`/api/user/playlists/${id}`);
    return res.data;
  },
};

const PLAYLIST_SONG = {
  add: async (playlistId: string, songId: string) => {
    const res = await axiosHelper().post<ApiResponse<PlaylistItem>>(
      `/api/user/playlists/${playlistId}/songs`,
      { songId }
    );
    return res.data;
  },
  remove: async (playlistId: string, songId: string) => {
    const res = await axiosHelper().delete<ApiResponse<PlaylistItem>>(
      `/api/user/playlists/${playlistId}/songs/${songId}`
    );
    return res.data;
  },
};

const NOTIFICATION = {
  getAll: async () => {
    const res = await axiosHelper().get<ApiResponse<NotificationsPayload>>(
      "/api/notifications"
    );
    return res.data;
  },
  markAsRead: async (id: string) => {
    const res = await axiosHelper().patch<ApiResponse<NotificationItem>>(
      `/api/notifications/${id}/read`
    );
    return res.data;
  },
  markAllAsRead: async () => {
    const res = await axiosHelper().patch<ApiResponse<{ updated: number }>>(
      "/api/notifications/read-all"
    );
    return res.data;
  },
  markRouteAsRead: async (route: string) => {
    const res = await axiosHelper().patch<
      ApiResponse<{ route: string; updated: number }>
    >(`/api/notifications/read-by-route?route=${encodeURIComponent(route)}`);
    return res.data;
  },
  delete: async (id: string) => {
    const res = await axiosHelper().delete<ApiResponse<string>>(
      `/api/notifications/${id}`
    );
    return res.data;
  },
  registerFcmToken: async (token: string, deviceInfo?: string) => {
    const res = await axiosHelper().post<
      ApiResponse<{ registered: boolean; fcmReady: boolean }>
    >("/api/notifications/fcm-token", { token, deviceInfo });
    return res.data;
  },
  unregisterFcmToken: async (token: string) => {
    const res = await axiosHelper().delete<ApiResponse<{ removed: boolean }>>(
      "/api/notifications/fcm-token",
      { data: { token } }
    );
    return res.data;
  },
};

export const AXIOS_API = {
  AUTH,
  MEDIA,
  GENRE,
  ADMIN_USER,
  ADMIN_EMAIL,
  SONG,
  INTERACTION,
  NOTIFICATION,
  USER,
  ALBUM,
  ARTIST,
  PLAYLIST,
  PLAYLIST_SONG,
};
