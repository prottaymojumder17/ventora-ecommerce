'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback
} from 'react';

import { useAuth } from './AuthContext';
import api from '@/lib/api';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();

  const [cartItems, setCartItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(true);

  const userId = user?._id || user?.id || null;

  const getToken = () => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
  };

  const authConfig = () => {
    const token = getToken();

    if (!token) {
      throw new Error('Please login to use your cart');
    }

    return {
      headers: {
        Authorization: `Bearer ${token}`
      }
    };
  };

  // Load cart whenever authenticated user changes
  const fetchCart = useCallback(async () => {
    if (!userId || authLoading) {
      setCartItems([]);
      setCartLoading(false);
      return;
    }

    setCartLoading(true);

    try {
      const { data } = await api.get('/cart', authConfig());

      if (data.success) {
        setCartItems(Array.isArray(data.cartItems) ? data.cartItems : []);
      }
    } catch (error) {
      console.error(
        'Cart loading failed:',
        error.response?.data?.message || error.message
      );
      setCartItems([]);
    } finally {
      setCartLoading(false);
    }
  }, [userId, authLoading]);

  useEffect(() => {
    if (authLoading) return;

    let cancelled = false;

    const load = async () => {
      if (!userId) {
        setCartItems([]);
        setCartLoading(false);
        return;
      }

      setCartLoading(true);

      try {
        const token = getToken();

        if (!token) {
          setCartItems([]);
          return;
        }

        const { data } = await api.get('/cart', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (!cancelled) {
          setCartItems(Array.isArray(data.cartItems) ? data.cartItems : []);
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Cart loading failed:', error.message);
          setCartItems([]);
        }
      } finally {
        if (!cancelled) {
          setCartLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [userId, authLoading]);

  // Add product
  const addToCart = useCallback(
    async (
      product,
      quantity = 1,
      selectedSize = null,
      selectedColor = null
    ) => {
      if (!userId) {
        throw new Error('Please login before adding products to cart');
      }

      const productId = product?._id || product?.id;

      if (!productId) {
        throw new Error('Invalid product');
      }

      const { data } = await api.post(
        '/cart/items',
        {
          productId,
          quantity,
          selectedSize,
          selectedColor
        },
        authConfig()
      );

      if (data.success) {
        setCartItems(data.cartItems || []);
      }

      return data;
    },
    [userId]
  );

  // Remove product
  const removeFromCart = useCallback(
    async (productId, selectedSize = null, selectedColor = null) => {
      if (!userId) return;

      const { data } = await api.delete('/cart/items', {
        ...authConfig(),
        data: {
          productId,
          selectedSize,
          selectedColor
        }
      });

      if (data.success) {
        setCartItems(data.cartItems || []);
      }
    },
    [userId]
  );

  // Update quantity
  const updateQuantity = useCallback(
    async (productId, quantity, selectedSize = null, selectedColor = null) => {
      if (!userId) return;

      if (quantity <= 0) {
        return removeFromCart(productId, selectedSize, selectedColor);
      }

      const { data } = await api.patch(
        '/cart/items',
        {
          productId,
          quantity,
          selectedSize,
          selectedColor
        },
        authConfig()
      );

      if (data.success) {
        setCartItems(data.cartItems || []);
      }
    },
    [userId, removeFromCart]
  );

  // Explicitly clear database cart
  const clearCart = useCallback(async () => {
    if (!userId) {
      setCartItems([]);
      return;
    }

    const { data } = await api.delete('/cart/clear', authConfig());

    if (data.success) {
      setCartItems([]);
    }
  }, [userId]);

  // Cart calculations
  const cartCount = cartItems.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0),
    0
  );

  const cartSubtotal = cartItems.reduce(
    (sum, item) =>
      sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartSubtotal,
        cartTotal: cartSubtotal,
        cartLoading,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        fetchCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used inside a CartProvider');
  }

  return context;
};
