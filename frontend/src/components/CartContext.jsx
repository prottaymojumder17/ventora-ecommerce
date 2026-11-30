'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback
} from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const LEGACY_CART_KEY = 'cartitems';

const getCartKey = user => {
  const userId = user?._id || user?.id;
  return userId ? `ventora_cart_${userId}` : 'ventora_cart_guest';
};

const readCartFromStorage = key => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeCartToStorage = (key, items) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
};

export function CartProvider({ children }) {
  const auth = useAuth() || {};
  const user = auth.user ?? null;
  const authLoading = Boolean(auth.loading);

  const [cartItems, setCartItems] = useState([]);
  const [hydratedKey, setHydratedKey] = useState(null);

  const activeKey = getCartKey(user);

  // Purono shared "cartitems" key thakle soriye dewa jate guest/user mix na hoy
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.removeItem(LEGACY_CART_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  // Auth loading sesh hole active user/guest key onujayi cart load kora
  useEffect(() => {
    if (authLoading) return;
    const savedItems = readCartFromStorage(activeKey);
    setCartItems(savedItems);
    setHydratedKey(activeKey);
  }, [activeKey, authLoading]);

  // Active key hydrate howar por changes save kora
  useEffect(() => {
    if (authLoading || hydratedKey !== activeKey) return;
    writeCartToStorage(activeKey, cartItems);
  }, [cartItems, activeKey, hydratedKey, authLoading]);

  const addToCart = useCallback(
    (product, quantity = 1, selectedSize = null, selectedColor = null) => {
      if (!product?._id && !product?.id) return;
      const prodId = product._id || product.id;

      setCartItems(prev => {
        const idx = prev.findIndex(
          item =>
            (item._id || item.id) === prodId &&
            (item.selectedSize || null) === (selectedSize || null) &&
            (item.selectedColor || null) === (selectedColor || null)
        );

        if (idx > -1) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            quantity: (updated[idx].quantity || 1) + quantity
          };
          return updated;
        }

        return [
          ...prev,
          {
            ...product,
            id: prodId,
            _id: prodId,
            quantity,
            selectedSize,
            selectedColor
          }
        ];
      });
    },
    []
  );

  const removeFromCart = useCallback(itemId => {
    setCartItems(prev => prev.filter(item => (item._id || item.id) !== itemId));
  }, []);

  const updateQuantity = useCallback((itemId, quantity) => {
    if (quantity <= 0) {
      setCartItems(prev =>
        prev.filter(item => (item._id || item.id) !== itemId)
      );
      return;
    }
    setCartItems(prev =>
      prev.map(item =>
        (item._id || item.id) === itemId ? { ...item, quantity } : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
    writeCartToStorage(activeKey, []);
  }, [activeKey]);

  const cartCount = cartItems.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0
  );

  const cartSubtotal = cartItems.reduce(
    (sum, item) =>
      sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartSubtotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside a CartProvider');
  }
  return ctx;
};
