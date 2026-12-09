import React, { createContext, useContext, useState, useCallback } from 'react';
import { useCart } from './CartContext';
import type { Product } from '../types';

const COMPARE_KEY = 'novatech_bd_compare_products';

export interface CompareStub {
  id: number;
  name: string;
  slug: string;
  image: string;
  price: number;
  discountPrice: number | null;
  categoryName: string;
}

interface CompareContextValue {
  items: CompareStub[];
  isCompared: (productId: number) => boolean;
  toggleCompare: (product: Product) => void;
  removeCompare: (productId: number) => void;
  clearCompare: () => void;
}

const CompareContext = createContext<CompareContextValue | undefined>(undefined);

function readCompare(): CompareStub[] {
  try {
    const raw = localStorage.getItem(COMPARE_KEY);
    return raw ? (JSON.parse(raw) as CompareStub[]) : [];
  } catch {
    return [];
  }
}

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const { pushToast } = useCart();
  const [items, setItems] = useState<CompareStub[]>(() => readCompare());

  const persist = (next: CompareStub[]) => {
    setItems(next);
    localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
  };

  const isCompared = useCallback(
    (productId: number) => items.some((i) => i.id === productId),
    [items]
  );

  const toggleCompare = useCallback(
    (product: Product) => {
      const exists = items.some((i) => i.id === product.id);
      if (exists) {
        persist(items.filter((i) => i.id !== product.id));
        pushToast('Removed from comparison list', 'info');
        return;
      }
      if (items.length >= 4) {
        pushToast('You can compare up to 4 products side by side.', 'error');
        return;
      }
      const next: CompareStub[] = [
        ...items,
        {
          id: product.id,
          name: product.name,
          slug: product.slug,
          image: product.images[0] ?? '/images/prod-ultrabook.jpg',
          price: product.price,
          discountPrice: product.discountPrice,
          categoryName: product.categoryName,
        },
      ];
      persist(next);
      pushToast(`Added to compare (${next.length}/4)`, 'info');
    },
    [items, pushToast]
  );

  const removeCompare = useCallback(
    (productId: number) => {
      persist(items.filter((i) => i.id !== productId));
    },
    [items]
  );

  const clearCompare = useCallback(() => {
    persist([]);
  }, []);

  return (
    <CompareContext.Provider
      value={{ items, isCompared, toggleCompare, removeCompare, clearCompare }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used inside CompareProvider');
  return ctx;
}
