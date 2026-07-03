import authClient from "./authClient";

export const authService = {
  async signup({ email, password, name }) {
    const { data } = await authClient.post("/api/v1/auth/signup", {
      email,
      password,
      name,
    });
    return data;
  },

  async login({ email, password }) {
    const { data } = await authClient.post("/api/v1/auth/login", {
      email,
      password,
    });
    // Expected shape: { access_token, token_type, expires_in }
    return data;
  },

  async getMe() {
    const { data } = await authClient.get("/api/v1/auth/me");
    return data;
  },
};
