import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { jwtDecode } from "jwt-decode";

import { authService } from "../services/authService";
import { CartContext } from "./CartContext";
import { tokenStorage } from "../utils/tokenStorage";

export const AuthContext = createContext(null);


function decodeUserFromToken(token) {
  try {
    const payload = jwtDecode(token);

    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
    };
  } catch {
    return null;
  }
}


export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const cartContext = useContext(CartContext);

  useEffect(() => {
    const token = tokenStorage.getToken();

    if (token && !tokenStorage.isExpired()) {
      setUser(decodeUserFromToken(token));
    } else if (token) {
      tokenStorage.clearToken();
    }

    setIsLoading(false);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const data = await authService.login(credentials);

      tokenStorage.setToken(
        data.access_token,
        data.expires_in
      );

      const decodedUser = decodeUserFromToken(
        data.access_token
      );

      setUser(decodedUser);

      if (cartContext?.fetchCart) {
        await cartContext.fetchCart();
      }

      return data;
    },
    [cartContext]
  );

  const signup = useCallback(async (details) => {
    return authService.signup(details);
  }, []);

  const logout = useCallback(() => {
    tokenStorage.clearToken();
    setUser(null);

    if (cartContext?.resetCart) {
      cartContext.resetCart();
    }
  }, [cartContext]);

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isLoading,
    login,
    signup,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}