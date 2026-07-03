import axios from "axios";
import { AUTH_SERVICE_URL } from "../utils/constants";
import { tokenStorage } from "../utils/tokenStorage";

const authClient = axios.create({
  baseURL: AUTH_SERVICE_URL,
  headers: { "Content-Type": "application/json" },
});

authClient.interceptors.request.use((config) => {
  const token = tokenStorage.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

authClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      tokenStorage.clearToken();
      // Full reload keeps auth state in sync everywhere (simplest approach
      // for now; can be replaced with a router-aware redirect later).
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default authClient;
