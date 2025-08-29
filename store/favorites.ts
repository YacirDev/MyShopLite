import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'favorites:v1';

export type FavoritesState = {
  favoriteIds: Set<string>;
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  hydrate: () => Promise<void>;
  clear: () => Promise<void>;
};

export const useFavoritesStore = create<FavoritesState>((set, get) => ({
  favoriteIds: new Set<string>(),
  toggleFavorite: (id: string) => {
    const next = new Set(get().favoriteIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    set({ favoriteIds: next });
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(next))).catch(() => {});
  },
  isFavorite: (id: string) => get().favoriteIds.has(id),
  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: string[] = JSON.parse(raw);
        set({ favoriteIds: new Set(parsed) });
      }
    } catch {}
  },
  clear: async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    set({ favoriteIds: new Set() });
  },
}));
