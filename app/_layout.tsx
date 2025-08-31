import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { useFavoritesStore } from '../store/favorites';

export default function RootLayout() {
  useEffect(() => {
    useFavoritesStore.getState().hydrate();
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false, title: '' }}/>
      <Stack.Screen name="product/[id]" options={{ headerShown: true }} />
    </Stack>
  );
}
