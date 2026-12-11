'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Lecture } from '@/lib/types';

interface CartContextValue {
  items: Lecture[];
  addItem: (lecture: Lecture) => void;
  removeItem: (lectureId: string) => void;
  clearCart: () => void;
  isInCart: (lectureId: string) => boolean;
  totalAmount: number;
  totalMrp: number;
  count: number;
}

const CART_KEY = 'facultydekho_cart_v1';
const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Lecture[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      setItems([]);
    }
  }, []);

  const persist = (next: Lecture[]) => {
    setItems(next);
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const addItem = (lecture: Lecture) => {
    setItems((prev) => {
      if (prev.some((i) => i.id === lecture.id)) return prev;
      const next = [...prev, lecture];
      try {
        localStorage.setItem(CART_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const removeItem = (lectureId: string) => {
    persist(items.filter((i) => i.id !== lectureId));
  };

  const clearCart = () => {
    persist([]);
  };

  const isInCart = (lectureId: string) => items.some((i) => i.id === lectureId);
  const totalAmount = items.reduce((sum, i) => sum + i.price, 0);
  const totalMrp = items.reduce((sum, i) => sum + (i.mrp || i.price), 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        clearCart,
        isInCart,
        totalAmount,
        totalMrp,
        count: items.length,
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
