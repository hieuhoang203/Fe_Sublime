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

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const isTransientColdStartError = (error: any): boolean => {
  const status = error?.response?.status;
  // Network error (no response), request timeout, or Render wake-up gateway errors
  if (!error?.response) return true;
  if (error?.code === "ECONNABORTED" || error?.code === "ERR_NETWORK") return true;
  return status === 502 || status === 503 || status === 504;
};

// Response interceptor with cold-start auto-retry + single-flight silent refresh on 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const requestUrl: string = originalRequest?.url || "";

    // 1. Auto-retry transient cold-start / network / 502-504 errors (Render wake-up)
    if (originalRequest && isTransientColdStartError(error)) {
      const retryCount = originalRequest._coldStartRetryCount || 0;
      const maxRetries = API_CONFIG.RETRY_ATTEMPTS ?? 2;
      if (retryCount < maxRetries) {
        originalRequest._coldStartRetryCount = retryCount + 1;
        await sleep((API_CONFIG.RETRY_DELAY_MS ?? 2500) * (retryCount + 1));
        return apiClient(originalRequest);
      }
    }

    // 2. Silent access-token refresh on 401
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
