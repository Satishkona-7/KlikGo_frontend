import { STORAGE_KEYS } from "./constants";

/**
 * All localStorage reads/writes for auth live here.
 * Keeping this isolated makes it trivial to swap storage strategy later
 * (e.g. httpOnly cookies) without touching the rest of the app.
 */
export const tokenStorage = {
  getToken() {
    return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  },

  setToken(token, expiresInSeconds) {
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
    if (expiresInSeconds) {
      const expiresAt = Date.now() + expiresInSeconds * 1000;
      localStorage.setItem(STORAGE_KEYS.TOKEN_EXPIRES_AT, String(expiresAt));
    }
  },

  clearToken() {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.TOKEN_EXPIRES_AT);
  },

  isExpired() {
    const expiresAt = localStorage.getItem(STORAGE_KEYS.TOKEN_EXPIRES_AT);
    if (!expiresAt) return false; // unknown expiry -> let the API 401 decide
    return Date.now() > Number(expiresAt);
  },
};
