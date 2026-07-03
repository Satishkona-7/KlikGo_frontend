import { API_PREFIX } from "../utils/constants";
import { orderClient } from "./orderClient";

export const orderService = {
  async placeOrder(payload) {
    const { data } = await orderClient.post(
      `${API_PREFIX}/orders`,
      payload
    );
    return data;
  },

  async getOrders() {
    const { data } = await orderClient.get(
      `${API_PREFIX}/orders`
    );
    return data;
  },

  async getOrderById(orderId) {
    const { data } = await orderClient.get(
      `${API_PREFIX}/orders/${orderId}`
    );
    return data;
  },

  async cancelOrder(orderId) {
    const { data } = await orderClient.patch(
      `${API_PREFIX}/orders/${orderId}/cancel`
    );
    return data;
  },

  async updateOrderPayment(orderId, payload) {
    const { data } = await orderClient.patch(
      `${API_PREFIX}/orders/${orderId}/payment`,
      payload
    );
    return data;
  },
};