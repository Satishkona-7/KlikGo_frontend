import productClient from "./productClient";

export const productService = {
  async getProducts(params = {}) {
    const { data } = await productClient.get("/api/v1/products", { params });
    return data;
  },

  async getProductById(id) {
    const { data } = await productClient.get(`/api/v1/products/${id}`);
    return data;
  },

  async createProduct(payload) {
    const { data } = await productClient.post("/api/v1/products", payload);
    return data;
  },

  async updateProduct(id, payload) {
    const { data } = await productClient.put(`/api/v1/products/${id}`, payload);
    return data;
  },

  async deleteProduct(id) {
    const { data } = await productClient.delete(`/api/v1/products/${id}`);
    return data;
  },
};
