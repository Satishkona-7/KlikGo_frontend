import { API_PREFIX } from "../utils/constants";
import { orderClient } from "./orderClient";

export const cartService = {
  async getCart() {
    const { data } = await orderClient.get(`${API_PREFIX}/cart`);
    return data;
  },

  async addToCart({ product_id, quantity }) {
    const { data } = await orderClient.post(
      `${API_PREFIX}/cart/items`,
      {
        product_id,
        quantity,
      }
    );
    return data;
  },

  async updateCartItem(productId, { quantity }) {
    const { data } = await orderClient.put(
      `${API_PREFIX}/cart/items/${productId}`,
      {
        quantity,
      }
    );
    return data;
  },

  async removeCartItem(productId) {
    const { data } = await orderClient.delete(
      `${API_PREFIX}/cart/items/${productId}`
    );
    return data;
  },

  async clearCart() {
    const { data } = await orderClient.delete(`${API_PREFIX}/cart`);
    return data;
  },
};