import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { cartService } from "../services/cartService";
import { tokenStorage } from "../utils/tokenStorage";

export const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [cartLoading, setCartLoading] = useState(false);
  const [cartInitialized, setCartInitialized] =
    useState(false);

  const syncCartMeta = useCallback((cartData) => {
    if (!cartData) {
      setCart(null);
      setCartCount(0);
      return;
    }

    setCart(cartData);

    const totalItems = Array.isArray(cartData.items)
      ? cartData.items.reduce(
          (sum, item) => sum + (item.quantity || 0),
          0
        )
      : 0;

    setCartCount(totalItems);
  }, []);

  const fetchCart = useCallback(async () => {
    if (!tokenStorage.getToken()) {
      syncCartMeta(null);
      setCartInitialized(true);
      return null;
    }

    setCartLoading(true);

    try {
      const data = await cartService.getCart();
      syncCartMeta(data);
      return data;
    } catch (error) {
      if (error?.response?.status === 404) {
        syncCartMeta(null);
        return null;
      }

      throw error;
    } finally {
      setCartLoading(false);
      setCartInitialized(true);
    }
  }, [syncCartMeta]);

  const addToCart = useCallback(
    async ({ product_id, quantity }) => {
      setCartLoading(true);

      try {
        const data = await cartService.addToCart({
          product_id,
          quantity,
        });

        syncCartMeta(data);
        return data;
      } finally {
        setCartLoading(false);
      }
    },
    [syncCartMeta]
  );

  const updateCartItem = useCallback(
    async (productId, quantity) => {
      setCartLoading(true);

      try {
        const data = await cartService.updateCartItem(
          productId,
          {
            quantity,
          }
        );

        syncCartMeta(data);
        return data;
      } finally {
        setCartLoading(false);
      }
    },
    [syncCartMeta]
  );

  const removeCartItem = useCallback(
    async (productId) => {
      setCartLoading(true);

      try {
        const data = await cartService.removeCartItem(
          productId
        );
        syncCartMeta(data);
        return data;
      } finally {
        setCartLoading(false);
      }
    },
    [syncCartMeta]
  );

  const clearCart = useCallback(async () => {
    setCartLoading(true);

    try {
      await cartService.clearCart();
      syncCartMeta(null);
    } finally {
      setCartLoading(false);
    }
  }, [syncCartMeta]);

  const resetCart = useCallback(() => {
    syncCartMeta(null);
    setCartInitialized(true);
  }, [syncCartMeta]);

  const checkoutCompleted = useCallback(() => {
    syncCartMeta(null);
    setCartInitialized(true);
  }, [syncCartMeta]);

  useEffect(() => {
    if (!tokenStorage.getToken()) {
      syncCartMeta(null);
      setCartInitialized(true);
      return;
    }

    fetchCart().catch(() => {
      syncCartMeta(null);
      setCartInitialized(true);
    });
  }, [fetchCart, syncCartMeta]);

  const value = useMemo(
    () => ({
      cart,
      cartCount,
      cartLoading,
      cartInitialized,
      fetchCart,
      addToCart,
      updateCartItem,
      removeCartItem,
      clearCart,
      resetCart,
      checkoutCompleted,
      setCart,
    }),
    [
      cart,
      cartCount,
      cartLoading,
      cartInitialized,
      fetchCart,
      addToCart,
      updateCartItem,
      removeCartItem,
      clearCart,
      resetCart,
      checkoutCompleted,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}