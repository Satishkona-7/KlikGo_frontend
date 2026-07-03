export const AUTH_SERVICE_URL =
  import.meta.env.VITE_AUTH_SERVICE_URL || "http://localhost:8000";

export const PRODUCT_SERVICE_URL =
  import.meta.env.VITE_PRODUCT_SERVICE_URL || "http://localhost:8001";

export const ORDER_SERVICE_URL =
  import.meta.env.VITE_ORDER_SERVICE_URL || "http://localhost:8002";

export const PAYMENT_SERVICE_URL =
  import.meta.env.VITE_PAYMENT_SERVICE_URL || "http://localhost:8003";

export const API_PREFIX =
  import.meta.env.VITE_API_PREFIX || "/api/v1";

export const STORAGE_KEYS = {
  ACCESS_TOKEN: "ecom_access_token",
  TOKEN_EXPIRES_AT: "ecom_token_expires_at",
};

export const PAYMENT_METHODS = {
  UPI: "UPI",
  CARD: "CARD",
  NET_BANKING: "NET_BANKING",
  CASH_ON_DELIVERY: "CASH_ON_DELIVERY",
};

export const PAYMENT_SIMULATION_STATUS = {
  SUCCESS: "SUCCESS",
  FAILED: "FAILED",
};

export const ORDER_STATUS = {
  PENDING: "PENDING",
  CONFIRMED: "CONFIRMED",
  PAYMENT_FAILED: "PAYMENT_FAILED",
  SHIPPED: "SHIPPED",
  DELIVERED: "DELIVERED",
  CANCELLED: "CANCELLED",
};

export const PAYMENT_STATUS = {
  PENDING: "PENDING",
  SUCCESS: "SUCCESS",
  FAILED: "FAILED",
  REFUNDED: "REFUNDED",
};