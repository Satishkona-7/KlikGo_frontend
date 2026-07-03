import axios from "axios";
import { PRODUCT_SERVICE_URL } from "../utils/constants";
import { tokenStorage } from "../utils/tokenStorage";

const productClient = axios.create({
  baseURL: PRODUCT_SERVICE_URL,
  headers: { "Content-Type": "application/json" },
});

productClient.interceptors.request.use((config) => {
  const token = tokenStorage.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

productClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      tokenStorage.clearToken();
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default productClient;
