import { useLocalSearchParams, Stack } from 'expo-router';
import { SafeAreaView, StyleSheet, Text, View, Image, Pressable, ScrollView } from 'react-native';
import { useEffect, useState } from 'react';
import { getProductByIdCached, type Product } from '../../lib/api'; // ⬅️ changed import
import { useFavoritesStore } from '../../store/favorites';
import { useCartStore } from '../../store/cart';
import { ShimmerProductDetails } from '../../components/ShimmerProductDetails';
import { Ionicons } from '@expo/vector-icons';

export default function ProductDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isFavorite = useFavoritesStore((s) => (id ? s.isFavorite(String(id)) : false));
  const toggle = useFavoritesStore((s) => s.toggleFavorite);

  // cart selectors/actions
  const cartAdd = useCartStore((s) => s.add);
  const inCartQty = useCartStore((s) => (id ? s.items?.[String(id)]?.quantity ?? 0 : 0));

  useEffect(() => {
    useFavoritesStore.getState().hydrate?.();
  }, []);

  // ⬇️ Offline-enabled product load (cache-first)
  useEffect(() => {
    (async () => {
      try {
        const found = await getProductByIdCached(String(id));
        if (!found) throw new Error('Product not found');
        setProduct(found);
      } catch (e: any) {
        setError(e?.message ?? 'Failed to load');
      }
    })();
  }, [id]);

  // Scroll to top on mount (for web)
  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
  }, []);

  if (error) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.error}>{error}</Text>
      </SafeAreaView>
    );
  }
  if (!product) return <ShimmerProductDetails />;

  const fav = isFavorite;

  const onAddToCart = () => {
    if (!product) return;
    cartAdd(
      {
        id: String(product.id),
        name: product.name ?? 'Product',
        price: Number(product.price ?? 0),
        image: product.image,
      },
      1
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ title: product.name }} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.imageWrapper}>
          <Image source={{ uri: product.image }} style={styles.image} />

          {/* overlay action buttons (heart + cart) */}
          <View style={styles.actionsRow}>
            <Pressable
              onPress={() => toggle(String(product.id))}
              accessibilityRole="button"
              accessibilityState={{ pressed: fav }}
              hitSlop={10}
              style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
            >
              <Ionicons name={fav ? 'heart' : 'heart-outline'} size={28} color="#FF3B30" />
            </Pressable>

            <Pressable
              onPress={onAddToCart}
              accessibilityRole="button"
              accessibilityLabel="Add to cart"
              hitSlop={10}
              style={({ pressed }) => [styles.iconBtn, styles.cartBtn, pressed && styles.pressed]}
            >
              <View style={{ position: 'relative' }}>
                <Ionicons name="cart-outline" size={28} color="#111827" />
                {inCartQty > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{inCartQty}</Text>
                  </View>
                )}
              </View>
            </Pressable>
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.price}>${product.price.toFixed(2)}</Text>
          <Text style={styles.desc}>{product.description}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  error: { color: '#FF3B30' },
  image: { width: '100%', aspectRatio: 1.2, backgroundColor: '#F2F2F7' },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 24 },
  content: { paddingVertical: 16, gap: 12 },
  name: { fontSize: 20, fontWeight: '700' },
  price: { fontSize: 18, fontWeight: '700', color: '#007AFF' },
  desc: { fontSize: 14, color: '#374151' },

  imageWrapper: {
    position: 'relative',
    width: '100%',
    aspectRatio: 1.2,
    backgroundColor: '#F2F2F7',
    justifyContent: 'center',
    alignItems: 'center',
  },

  actionsRow: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    flexDirection: 'row',
    gap: 12,
  },
  iconBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cartBtn: { backgroundColor: '#F3F4F6' },
  pressed: { opacity: 0.6 },

  badge: {
    position: 'absolute',
    top: -6,
    right: -8,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { color: 'white', fontSize: 11, fontWeight: '700' },
});
