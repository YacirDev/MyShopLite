import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { useFavoritesStore } from '../store/favorites';

export default function RootLayout() {
  useEffect(() => {
    useFavoritesStore.getState().hydrate();
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="product/[id]" options={{ headerShown: true }} />
    </Stack>
  );
}
