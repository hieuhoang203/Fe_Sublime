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

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_KEYS.ACCOUNT);
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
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
