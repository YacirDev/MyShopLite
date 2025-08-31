import { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { Link } from 'expo-router';
import {
  fetchProductsCached, // ⬅️ use cached API
  type Product,
  type PaginatedResponse,
} from '../../lib/api';
import { ProductCard } from '../../components/ProductCard';
import { ShimmerProductList } from '../../components/ShimmerProductList';
import { ShimmerSearchBar } from '../../components/ShimmerSearchBar';

export default function HomeScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isOffline, setIsOffline] = useState(false);

  const { width } = useWindowDimensions();
  const numColumns = width >= 768 ? 2 : 1;

  // Listen to connectivity (for banner UX)
  useEffect(() => {
    const sub = NetInfo.addEventListener((st) => setIsOffline(!st.isConnected));
    return () => sub();
  }, []);

  const load = async (pageNum: number = 1, append: boolean = false) => {
    if (pageNum === 1) {
      setError(null);
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      // ⬇️ cache-first fetch (works offline)
      const response: PaginatedResponse = await fetchProductsCached(pageNum, 10);

      if (append) {
        setProducts((prev) => [...prev, ...response.products]);
      } else {
        setProducts(response.products);
      }

      setHasMore(response.hasMore);
      setPage(pageNum);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    load(1, false);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => p.name.toLowerCase().includes(q));
  }, [products, search]);

  const handleLoadMore = () => {
    if (!loadingMore && hasMore && search.trim() === '') {
      load(page + 1, true);
    }
  };

  const handleRefresh = () => {
    load(1, false);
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
      {/* Offline banner (optional) */}
      {isOffline && (
        <View style={styles.offlineBar}>
          <Text style={styles.offlineText}>You’re offline — showing cached results</Text>
        </View>
      )}

      {loading ? (
        <ShimmerSearchBar />
      ) : (
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search products"
          accessibilityLabel="Search products"
          style={styles.search}
          returnKeyType="search"
        />
      )}

      {error ? (
        <View style={styles.center}>
          <Text accessibilityLiveRegion="polite" style={styles.error}>
            Error: {error}
          </Text>
        </View>
      ) : loading ? (
        <ShimmerProductList />
      ) : filtered.length === 0 ? (
        <View style={styles.center}>
          <Text accessibilityLiveRegion="polite">No products match your search.</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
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
          refreshControl={<RefreshControl refreshing={loading} onRefresh={handleRefresh} />}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.1}
          ListFooterComponent={renderFooter}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7', marginTop: 40 },
  search: {
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderColor: '#E5E7EB',
    borderWidth: StyleSheet.hairlineWidth,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  error: { color: '#FF3B30' },
  footer: {
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  endText: { color: '#8E8E93', fontSize: 14, textAlign: 'center' },
  loadingText: { color: '#8E8E93', fontSize: 14 },

  offlineBar: {
    backgroundColor: '#FEF3C7',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F59E0B',
  },
  offlineText: { color: '#92400E', fontWeight: '600', textAlign: 'center' },
});
