import axios from "axios";
import {
  ORDER_SERVICE_URL,
  PAYMENT_SERVICE_URL,
} from "../utils/constants";
import { tokenStorage } from "../utils/tokenStorage";

const orderClient = axios.create({
  baseURL: ORDER_SERVICE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const paymentClient = axios.create({
  baseURL: PAYMENT_SERVICE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const attachAuthToken = (config) => {
  const token = tokenStorage.getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
};

const handleAuthError = (error) => {
  if (error.response?.status === 401) {
    tokenStorage.clearToken();

    if (window.location.pathname !== "/login") {
      window.location.href = "/login";
    }
  }

  return Promise.reject(error);
};

orderClient.interceptors.request.use(attachAuthToken);
paymentClient.interceptors.request.use(attachAuthToken);

orderClient.interceptors.response.use(
  (response) => response,
  handleAuthError
);

paymentClient.interceptors.response.use(
  (response) => response,
  handleAuthError
);

export { orderClient, paymentClient };