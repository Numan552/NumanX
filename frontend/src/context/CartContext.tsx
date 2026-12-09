import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiRequest } from '../services/api';
import { useAuth } from './AuthContext';
import type { CartItem, Product } from '../types';

const GUEST_CART_KEY = 'novatech_bd_guest_cart';

interface ToastMessage {
  id: number;
  text: string;
  type: 'success' | 'error' | 'info';
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotal: number;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number, openDrawer?: boolean) => Promise<boolean>;
  updateQuantity: (productId: number, quantity: number) => Promise<void>;
  removeFromCart: (productId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  toasts: ToastMessage[];
  pushToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: number) => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function readGuestCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items: CartItem[]) {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<CartItem[]>(() => readGuestCart());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      setItems(readGuestCart());
      return;
    }

    let cancelled = false;
    async function syncCart() {
      const guestItems = readGuestCart();
      try {
        if (guestItems.length > 0) {
          const merged = await apiRequest<{ items: CartItem[] }>('/cart/merge', {
            method: 'POST',
            body: JSON.stringify({
              items: guestItems.map((i) => ({ productId: i.productId, quantity: i.quantity })),
            }),
          });
          localStorage.removeItem(GUEST_CART_KEY);
          if (!cancelled) setItems(merged.items);
        } else {
          const data = await apiRequest<{ items: CartItem[] }>('/cart');
          if (!cancelled) setItems(data.items);
        }
      } catch {
        // Keep current state silently if offline
      }
    }

    syncCart();
    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  const addToCart = useCallback(
    async (product: Product, quantity = 1, openDrawer = true) => {
      if (product.availabilityStatus === 'out_of_stock' || product.stock <= 0) {
        pushToast('This item is currently out of stock.', 'error');
        return false;
      }

      if (user) {
        try {
          const data = await apiRequest<{ items: CartItem[] }>('/cart/items', {
            method: 'POST',
            body: JSON.stringify({ productId: product.id, quantity }),
          });
          setItems(data.items);
          pushToast(`Added "${product.name.slice(0, 38)}..." to cart`);
          if (openDrawer) setDrawerOpen(true);
          return true;
        } catch (err) {
          pushToast(err instanceof Error ? err.message : 'Could not add to cart', 'error');
          return false;
        }
      }

      const current = readGuestCart();
      const idx = current.findIndex((i) => i.productId === product.id);
      const unitPrice = product.discountPrice ?? product.price;

      if (idx >= 0) {
        const nextQty = Math.min(product.stock, current[idx].quantity + quantity);
        current[idx] = {
          ...current[idx],
          quantity: nextQty,
          lineTotal: unitPrice * nextQty,
        };
      } else {
        const clampedQty = Math.min(product.stock, quantity);
        current.unshift({
          productId: product.id,
          quantity: clampedQty,
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          brand: product.brand,
          price: product.price,
          discountPrice: product.discountPrice,
          unitPrice,
          lineTotal: unitPrice * clampedQty,
          stock: product.stock,
          availabilityStatus: product.availabilityStatus,
          image: product.images[0] ?? '/images/prod-ultrabook.jpg',
          categoryName: product.categoryName,
          categorySlug: product.categorySlug,
        });
      }
      writeGuestCart(current);
      setItems([...current]);
      pushToast(`Added "${product.name.slice(0, 38)}..." to cart`);
      if (openDrawer) setDrawerOpen(true);
      return true;
    },
    [user, pushToast]
  );

  const updateQuantity = useCallback(
    async (productId: number, quantity: number) => {
      const clamped = Math.max(1, quantity);
      if (user) {
        try {
          const data = await apiRequest<{ items: CartItem[] }>(`/cart/items/${productId}`, {
            method: 'PATCH',
            body: JSON.stringify({ quantity: clamped }),
          });
          setItems(data.items);
        } catch (err) {
          pushToast(err instanceof Error ? err.message : 'Failed to update quantity', 'error');
        }
        return;
      }

      const next = readGuestCart().map((item) => {
        if (item.productId !== productId) return item;
        const safeQty = Math.min(item.stock, clamped);
        return { ...item, quantity: safeQty, lineTotal: item.unitPrice * safeQty };
      });
      writeGuestCart(next);
      setItems(next);
    },
    [user, pushToast]
  );

  const removeFromCart = useCallback(
    async (productId: number) => {
      if (user) {
        try {
          const data = await apiRequest<{ items: CartItem[] }>(`/cart/items/${productId}`, {
            method: 'DELETE',
          });
          setItems(data.items);
          pushToast('Removed item from cart', 'info');
        } catch (err) {
          pushToast(err instanceof Error ? err.message : 'Failed to remove item', 'error');
        }
        return;
      }

      const next = readGuestCart().filter((i) => i.productId !== productId);
      writeGuestCart(next);
      setItems(next);
      pushToast('Removed item from cart', 'info');
    },
    [user, pushToast]
  );

  const clearCart = useCallback(async () => {
    if (user) {
      await apiRequest<{ items: CartItem[] }>('/cart', { method: 'DELETE' }).catch(() => null);
    }
    localStorage.removeItem(GUEST_CART_KEY);
    setItems([]);
  }, [user]);

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        subtotal,
        drawerOpen,
        setDrawerOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
