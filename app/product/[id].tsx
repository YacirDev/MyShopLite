// import { useLocalSearchParams, Stack } from 'expo-router';
// import { SafeAreaView, StyleSheet, Text, View, Image, Pressable } from 'react-native';
// import { useEffect, useState } from 'react';
// import { fetchProducts, type Product } from '../../lib/api';
// import { useFavoritesStore } from '../../store/favorites';
// import { ShimmerProductDetails } from '../../components/ShimmerProductDetails';
// import { Ionicons } from '@expo/vector-icons';

// export default function ProductDetails() {
//   const { id } = useLocalSearchParams<{ id: string }>();
//   const [product, setProduct] = useState<Product | null>(null);
//   const [error, setError] = useState<string | null>(null);
//   const isFavorite = useFavoritesStore((s) => (id ? s.isFavorite(String(id)) : false));
//   const toggle = useFavoritesStore((s) => s.toggleFavorite);

//   useEffect(() => {
//     useFavoritesStore.getState().hydrate();
//   }, []);

//   useEffect(() => {
//     (async () => {
//       try {
//         const data = await fetchProducts();
//         const found = data?.products?.find((p) => String(p.id) === String(id));
//         if (!found) throw new Error('Product not found');
//         setProduct(found);
//       } catch (e: any) {
//         setError(e?.message ?? 'Failed to load');
//       }
//     })();
//   }, [id]);

//   if (error) {
//     return (
//       <SafeAreaView style={styles.center}>
//         <Text style={styles.error}>{error}</Text>
//       </SafeAreaView>
//     );
//   }
//   if (!product) {
//     return <ShimmerProductDetails />;
//   }

//   const fav = isFavorite;

//   return (
//     <SafeAreaView style={styles.container}>
//       <Stack.Screen options={{ title: product.name }} />
//       <View style={styles.imageWrapper}>
//         <Image source={{ uri: product.image }} style={styles.image} />
//         <Pressable
//           onPress={() => toggle(String(product.id))}
//           accessibilityRole="button"
//           accessibilityState={{ pressed: fav }}
//           style={styles.heartBtn}
//           hitSlop={10}
//         >
//           <Ionicons
//             name={fav ? 'heart' : 'heart-outline'}
//             size={32}
//             color={fav ? '#FF3B30' : '#FF3B30'}
//           />
//         </Pressable>
//       </View>
//       <View style={styles.content}>
//         <Text style={styles.name}>{product.name}</Text>
//         <Text style={styles.price}>${product.price.toFixed(2)}</Text>
//         <Text style={styles.desc}>{product.description}</Text>
//       </View>
//     </SafeAreaView>
//   );
// }
import { useLocalSearchParams, Stack } from 'expo-router';
import { SafeAreaView, StyleSheet, Text, View, Image, Pressable, ScrollView } from 'react-native';
import { useEffect, useState } from 'react';
import { fetchProducts, type Product } from '../../lib/api';
import { useFavoritesStore } from '../../store/favorites';
import { ShimmerProductDetails } from '../../components/ShimmerProductDetails';
import { Ionicons } from '@expo/vector-icons';

export default function ProductDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isFavorite = useFavoritesStore((s) => (id ? s.isFavorite(String(id)) : false));
  const toggle = useFavoritesStore((s) => s.toggleFavorite);

  useEffect(() => {
    useFavoritesStore.getState().hydrate();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchProducts();
        const found = data?.products?.find((p) => String(p.id) === String(id));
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
  if (!product) {
    return <ShimmerProductDetails />;
  }

  const fav = isFavorite;

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ title: product.name }} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.imageWrapper}>
          <Image source={{ uri: product.image }} style={styles.image} />
          <Pressable
            onPress={() => toggle(String(product.id))}
            accessibilityRole="button"
            accessibilityState={{ pressed: fav }}
            style={styles.heartBtn}
            hitSlop={10}
          >
            <Ionicons
              name={fav ? 'heart' : 'heart-outline'}
              size={32}
              color={fav ? '#FF3B30' : '#FF3B30'}
            />
          </Pressable>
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
  scrollContent: { paddingHorizontal: 16, paddingBottom: 24 }, // <-- add horizontal padding here
  content: { paddingVertical: 16, gap: 12 }, // <-- remove horizontal padding here
  name: { fontSize: 20, fontWeight: '700' },
  price: { fontSize: 18, fontWeight: '700', color: '#007AFF' },
  desc: { fontSize: 14, color: '#374151' },
  favBtn: { marginTop: 8, padding: 12, backgroundColor: '#E5E7EB', borderRadius: 8, alignItems: 'center' },
  imageWrapper: { position: 'relative', width: '100%', aspectRatio: 1.2, backgroundColor: '#F2F2F7', justifyContent: 'center', alignItems: 'center' },
  heartBtn: {position: 'absolute', right: 16, bottom: 16, padding: 4, justifyContent: 'center', alignItems: 'center' },
});

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#fff' },
//   center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
//   error: { color: '#FF3B30' },
//   image: { width: '100%', aspectRatio: 1.2, backgroundColor: '#F2F2F7' },
//   content: { padding: 16, gap: 12 },
//   name: { fontSize: 20, fontWeight: '700' },
//   price: { fontSize: 18, fontWeight: '700', color: '#007AFF' },
//   desc: { fontSize: 14, color: '#374151' },
//   favBtn: {
//     marginTop: 8,
//     padding: 12,
//     backgroundColor: '#E5E7EB',
//     borderRadius: 8,
//     alignItems: 'center',
//   },
//   imageWrapper: {
//     position: 'relative',
//     width: '100%',
//     aspectRatio: 1.2,
//     backgroundColor: '#F2F2F7',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   heartBtn: {
//     position: 'absolute',
//     right: 16,
//     bottom: 16,
//     padding: 4,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
// });
