import { API_PREFIX } from "../utils/constants";
import { paymentClient } from "./orderClient";

export const paymentService = {
  async createPayment(payload) {
    const { data } = await paymentClient.post(
      `${API_PREFIX}/payments`,
      payload
    );
    return data;
  },

  async getPaymentById(paymentId) {
    const { data } = await paymentClient.get(
      `${API_PREFIX}/payments/${paymentId}`
    );
    return data;
  },

  async getPaymentsByOrderId(orderId) {
    const { data } = await paymentClient.get(
      `${API_PREFIX}/payments/order/${orderId}`
    );
    return data;
  },

  async retryPayment(paymentId, payload) {
    const { data } = await paymentClient.post(
      `${API_PREFIX}/payments/${paymentId}/retry`,
      payload
    );
    return data;
  },
};