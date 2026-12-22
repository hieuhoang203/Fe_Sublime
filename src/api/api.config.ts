import { API_CONFIG, STORAGE_KEYS } from "@/constant";
import { handleError } from "@/constant/helpers";
import axios from "axios";

const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Request interceptor (attached once to the shared singleton instance)
apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let refreshPromise: Promise<string | null> | null = null;

const clearAuthStorage = () => {
  localStorage.removeItem(STORAGE_KEYS.ACCOUNT);
  localStorage.removeItem(STORAGE_KEYS.TOKEN);
  localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
};

const requestNewAccessToken = async (): Promise<string | null> => {
  const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
  if (!refreshToken) return null;

  try {
    const res = await axios.post(
      `${API_CONFIG.BASE_URL}/api/auth/refresh`,
      { refreshToken },
      {
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
        timeout: API_CONFIG.TIMEOUT,
      }
    );
    const payload = res.data;
    const newAccessToken: string | undefined =
      payload?.data?.accessToken || payload?.data?.token;
    const newRefreshToken: string | undefined = payload?.data?.refreshToken;

    if (payload?.result?.status && newAccessToken) {
      localStorage.setItem(STORAGE_KEYS.TOKEN, newAccessToken);
      if (newRefreshToken) {
        localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, newRefreshToken);
      }
      return newAccessToken;
    }
    return null;
  } catch {
    return null;
  }
};

// Response interceptor with single-flight silent refresh on 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const requestUrl: string = originalRequest?.url || "";
    const isAuthEndpoint =
      requestUrl.includes("/api/auth/refresh") ||
      requestUrl.includes("/api/auth/login") ||
      requestUrl.includes("/api/auth/admin/login") ||
      requestUrl.includes("/api/auth/register");

    if (
      status === 401 &&
      typeof window !== "undefined" &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      const hasRefreshToken = Boolean(
        localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN)
      );

      if (hasRefreshToken) {
        originalRequest._retry = true;
        if (!refreshPromise) {
          refreshPromise = requestNewAccessToken().finally(() => {
            refreshPromise = null;
          });
        }

        const newAccessToken = await refreshPromise;
        if (newAccessToken) {
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return apiClient(originalRequest);
        }
      }

      clearAuthStorage();
    }

    return Promise.reject(error);
  }
);

const axiosHelper = () => apiClient;

export const apiRequest = async (config: any) => {
  try {
    return await apiClient.request(config);
  } catch (error) {
    throw new Error(handleError(error as any));
  }
};

export { apiClient };
export default axiosHelper;
