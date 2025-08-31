import { useEffect, useMemo, useState } from 'react';
import { FlatList, SafeAreaView,Platform, StatusBar, StyleSheet, Text, View, useWindowDimensions, ActivityIndicator } from 'react-native';
import { Link } from 'expo-router';
import { fetchProducts, type Product, type PaginatedResponse } from '../../lib/api';
import { useFavoritesStore } from '../../store/favorites';
import { ProductCard } from '../../components/ProductCard';
import { ShimmerProductList } from '../../components/ShimmerProductList';

export default function FavoritesScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const { width } = useWindowDimensions();
  const numColumns = width >= 768 ? 2 : 1;
  const favoriteIds = useFavoritesStore(s => s.favoriteIds);

  const loadProducts = async (pageNum: number = 1, append: boolean = false) => {
    if (pageNum === 1) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const response: PaginatedResponse = await fetchProducts(pageNum, 20);

      if (append) {
        setProducts(prev => [...prev, ...response.products]);
      } else {
        setProducts(response.products);
      }

      setHasMore(response.hasMore);
      setPage(pageNum);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => { useFavoritesStore.getState().hydrate(); }, []);
  useEffect(() => {
    loadProducts(1, false);
  }, []);

  const favorites = useMemo(() => products.filter(p => favoriteIds.has(String(p.id))), [products, favoriteIds]);

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      loadProducts(page + 1, true);
    }
  };

  const renderFooter = () => {
    if (!hasMore && products.length > 0) {
      return (
        <View style={styles.footer}>
          <Text style={styles.endText}>No more products</Text>
        </View>
      );
    }

    if (loadingMore) {
      return (
        <View style={styles.footer}>
          <ActivityIndicator size="small" color="#007AFF" />
          <Text style={styles.loadingText}>Loading more products...</Text>
        </View>
      );
    }

    return null;
  };

  return (
    <SafeAreaView style={styles.container}>
      {loading ? (
        <ShimmerProductList />
      ) : favorites.length === 0 ? (
        <View style={styles.center}><Text>No favorites yet.</Text></View>
      ) : (
        <FlatList
          data={favorites}
          key={numColumns}
          numColumns={numColumns}
          columnWrapperStyle={numColumns > 1 ? { gap: 16 } : undefined}
          contentContainerStyle={{ padding: 16, gap: 16 }}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Link href={{ pathname: '/product/[id]', params: { id: item.id } }} asChild>
              <ProductCard product={item} accessibilityLabel={`${item.name}, $${item.price}`} />
            </Link>
          )}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.1}
          ListFooterComponent={renderFooter}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7',paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0, },
  title: { fontSize: 24, fontWeight: '700', padding: 16, textAlign: 'center', marginTop: 30 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  footer: {
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  endText: {
    color: '#8E8E93',
    fontSize: 14,
    textAlign: 'center'
  },
  loadingText: {
    color: '#8E8E93',
    fontSize: 14
  },
});
