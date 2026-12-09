import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiRequest } from '../services/api';
import { useAuth } from './AuthContext';
import { useCart } from './CartContext';
import type { Product, WishlistItem } from '../types';

const GUEST_WISHLIST_KEY = 'novatech_bd_guest_wishlist';

interface WishlistContextValue {
  items: WishlistItem[];
  isWishlisted: (productId: number) => boolean;
  toggleWishlist: (product: Product) => Promise<void>;
  removeFromWishlist: (productId: number) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

function readGuestWishlist(): WishlistItem[] {
  try {
    const raw = localStorage.getItem(GUEST_WISHLIST_KEY);
    return raw ? (JSON.parse(raw) as WishlistItem[]) : [];
  } catch {
    return [];
  }
}

function writeGuestWishlist(items: WishlistItem[]) {
  localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(items));
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const { pushToast } = useCart();
  const [items, setItems] = useState<WishlistItem[]>(() => readGuestWishlist());

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setItems(readGuestWishlist());
      return;
    }

    let cancelled = false;
    async function syncWishlist() {
      const guest = readGuestWishlist();
      try {
        if (guest.length > 0) {
          const merged = await apiRequest<{ items: WishlistItem[] }>('/wishlist/merge', {
            method: 'POST',
            body: JSON.stringify({ productIds: guest.map((i) => i.productId) }),
          });
          localStorage.removeItem(GUEST_WISHLIST_KEY);
          if (!cancelled) setItems(merged.items);
        } else {
          const data = await apiRequest<{ items: WishlistItem[] }>('/wishlist');
          if (!cancelled) setItems(data.items);
        }
      } catch {
        // Ignore transient sync error
      }
    }

    syncWishlist();
    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  const isWishlisted = useCallback(
    (productId: number) => items.some((i) => i.productId === productId),
    [items]
  );

  const toggleWishlist = useCallback(
    async (product: Product) => {
      if (user) {
        try {
          const data = await apiRequest<{ added: boolean; items: WishlistItem[] }>(
            '/wishlist/toggle',
            {
              method: 'POST',
              body: JSON.stringify({ productId: product.id }),
            }
          );
          setItems(data.items);
          pushToast(data.added ? 'Saved to your wishlist' : 'Removed from wishlist', 'info');
        } catch (err) {
          pushToast(err instanceof Error ? err.message : 'Wishlist error', 'error');
        }
        return;
      }

      const current = readGuestWishlist();
      const exists = current.some((i) => i.productId === product.id);
      let next: WishlistItem[];
      if (exists) {
        next = current.filter((i) => i.productId !== product.id);
        pushToast('Removed from wishlist', 'info');
      } else {
        next = [
          {
            productId: product.id,
            name: product.name,
            slug: product.slug,
            sku: product.sku,
            brand: product.brand,
            price: product.price,
            discountPrice: product.discountPrice,
            stock: product.stock,
            availabilityStatus: product.availabilityStatus,
            ratingAvg: product.ratingAvg,
            reviewCount: product.reviewCount,
            images: product.images,
            shortSpecs: product.shortSpecs,
            categoryName: product.categoryName,
            categorySlug: product.categorySlug,
          },
          ...current,
        ];
        pushToast('Saved to wishlist');
      }
      writeGuestWishlist(next);
      setItems(next);
    },
    [user, pushToast]
  );

  const removeFromWishlist = useCallback(
    async (productId: number) => {
      if (user) {
        const data = await apiRequest<{ items: WishlistItem[] }>(`/wishlist/${productId}`, {
          method: 'DELETE',
        });
        setItems(data.items);
        return;
      }
      const next = readGuestWishlist().filter((i) => i.productId !== productId);
      writeGuestWishlist(next);
      setItems(next);
    },
    [user]
  );

  return (
    <WishlistContext.Provider
      value={{ items, isWishlisted, toggleWishlist, removeFromWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider');
  return ctx;
}
