// store/cart.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type CartItem = {
  id: string;
  name: string;
  price: number;     // per unit
  quantity: number;  // >= 1
  image?: string;
};

type CartState = {
  items: Record<string, CartItem>; // O(1) lookups, no duplicates
  add: (item: Omit<CartItem, 'quantity'>, qty?: number) => void;
  increment: (id: string, by?: number) => void;
  decrement: (id: string, by?: number) => void;
  setQuantity: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;

  // selectors (derived)
  count: () => number;        // total unique lines
  totalQty: () => number;     // sum of quantities
  subtotal: () => number;     // sum(price * qty)
  list: () => CartItem[];     // array view for UI
};

const clampQty = (n: number) => (n < 1 ? 1 : Math.floor(n));

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: {},

      add: (item, qty = 1) =>
        set((state) => {
          const existing = state.items[item.id];
          const nextQty = clampQty((existing?.quantity ?? 0) + qty);
          return {
            items: {
              ...state.items,
              [item.id]: { ...existing, ...item, quantity: nextQty },
            },
          };
        }),

      increment: (id, by = 1) =>
        set((state) => {
          const existing = state.items[id];
          if (!existing) return { items: state.items };
          return {
            items: { ...state.items, [id]: { ...existing, quantity: existing.quantity + by } },
          };
        }),

      decrement: (id, by = 1) =>
        set((state) => {
          const existing = get().items[id];
          if (!existing) return { items: get().items };
          const next = existing.quantity - by;
          if (next <= 0) {
            const { [id]: _, ...rest } = get().items;
            return { items: rest };
          }
          return { items: { ...get().items, [id]: { ...existing, quantity: next } } };
        }),

      setQuantity: (id, qty) =>
        set((state) => {
          const existing = state.items[id];
          if (!existing) return { items: state.items };
          const q = clampQty(qty);
          return {
            items:
              q <= 0
                ? (() => {
                    const { [id]: _, ...rest } = state.items;
                    return rest;
                  })()
                : { ...state.items, [id]: { ...existing, quantity: q } },
          };
        }),

      remove: (id) =>
        set((state) => {
          const { [id]: _, ...rest } = state.items;
          return { items: rest };
        }),

      clear: () => set({ items: {} }),

      // selectors
      count: () => Object.keys(get().items).length,
      totalQty: () => Object.values(get().items).reduce((a, i) => a + i.quantity, 0),
      subtotal: () => Object.values(get().items).reduce((a, i) => a + i.price * i.quantity, 0),
      list: () => Object.values(get().items),
    }),
    {
      name: 'cart:v1', // storage key
      storage: createJSONStorage(() => AsyncStorage), // works on native + web
      // Optional: migrate keys/shape in future
      version: 1,
      partialize: (state) => ({ items: state.items }), // don’t persist selectors
    }
  )
);
