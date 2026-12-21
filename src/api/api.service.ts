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
  email: string;
  role: "USER" | "ARTIST" | "ADMIN";
  status: number;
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
  token: string | null;
  user: AuthUser;
}

const apiPath = {
  AUTH: {
    login: "/api/auth/login",
    adminLogin: "/api/auth/admin/login",
    register: "/api/auth/register",
    me: "/api/auth/me",
  },
  SONG: {
    create: "/api/song/create",
    update: "/api/song/update",
    delete: "/api/song/delete",
    get: "/api/song/get",
    getAll: "/api/song/getAll",
  },
  USER: {
    create: "/api/user/create",
    update: "/api/user/update",
    delete: "/api/user/delete",
    get: "/api/user/get",
    getAll: "/api/user/getAll",
  },
  ALBUM: {
    create: "/api/album/create",
    update: "/api/album/update",
    delete: "/api/album/delete",
    get: "/api/album/get",
    getAll: "/api/album/getAll",
  },
  ARTIST: {
    create: "/api/artist/create",
    update: "/api/artist/update",
    delete: "/api/artist/delete",
    get: "/api/artist/get",
    getAll: "/api/artist/getAll",
  },
  GENRE: {
    create: "/api/genre/create",
    update: "/api/genre/update",
    delete: "/api/genre/delete",
    get: "/api/genre/get",
    getAll: "/api/genre/getAll",
  },
  PLAYLIST: {
    create: "/api/playlist/create",
    update: "/api/playlist/update",
    delete: "/api/playlist/delete",
    get: "/api/playlist/get",
    getAll: "/api/playlist/getAll",
  },
  PLAYLIST_SONG: {
    create: "/api/playlistSong/create",
    update: "/api/playlistSong/update",
    delete: "/api/playlistSong/delete",
    get: "/api/playlistSong/get",
    getAll: "/api/playlistSong/getAll",
  },
};

const AUTH = {
  register: async (data: RegisterFormData) => {
    const res = await axiosHelper().post<ApiResponse<AuthPayload>>(
      apiPath.AUTH.register,
      data
    );
    return res.data;
  },
  login: async (data: LoginPayload) => {
    const res = await axiosHelper().post<ApiResponse<AuthPayload>>(
      apiPath.AUTH.login,
      data
    );
    return res.data;
  },
  adminLogin: async (data: LoginPayload) => {
    const res = await axiosHelper().post<ApiResponse<AuthPayload>>(
      apiPath.AUTH.adminLogin,
      data
    );
    return res.data;
  },
  me: async () => {
    const res = await axiosHelper().get<ApiResponse<AuthUser>>(apiPath.AUTH.me);
    return res.data;
  },
};

const SONG = {};
const USER = {};
const ALBUM = {};
const ARTIST = {};

const GENRE = {
  create: async (data: any) => axiosHelper().post(apiPath.GENRE.create, data),
  update: async (id: string, data: any) =>
    axiosHelper().put(`${apiPath.GENRE.update}/${id}`, data),
  delete: async (id: string) =>
    axiosHelper().delete(`${apiPath.GENRE.delete}/${id}`),
  get: async (id: string) => axiosHelper().get(`${apiPath.GENRE.get}/${id}`),
  getAll: async () => axiosHelper().get(apiPath.GENRE.getAll),
};

const PLAYLIST = {};
const PLAYLIST_SONG = {};

export const AXIOS_API = {
  AUTH,
  SONG,
  USER,
  ALBUM,
  ARTIST,
  GENRE,
  PLAYLIST,
  PLAYLIST_SONG,
};
