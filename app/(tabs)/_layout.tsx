import { Tabs } from 'expo-router';
import React, { useMemo } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useCartStore } from '../../store/cart';

export default function TabLayout() {
  const items = useCartStore((s) => s.items);
  const totalQty = useMemo(
    () => Object.values(items).reduce((a: number, i: any) => a + (i?.quantity ?? 0), 0),
    [items]
  );
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#8E8E93',
        headerShown: true,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Products',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="list" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: 'Favorites',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="heart" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Cart',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (<Ionicons name="cart-outline" size={size} color={color} />),
          tabBarBadge: totalQty > 0 ? totalQty : undefined,
        }}
      />
    </Tabs>
  );
}
