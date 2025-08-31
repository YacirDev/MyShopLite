// lib/api.ts
import NetInfo from '@react-native-community/netinfo';
import { cacheGet, cacheSet } from './cache';

export const API_URL = 'https://mocki.io/v1/c53fb45e-5085-487a-afac-0295f62fb86e';

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category?: string;
};

export type PaginatedResponse = {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
};

// ------------------------------
// Internal helpers & constants
// ------------------------------
const PRODUCTS_CACHE_KEY = 'cache:products:all';
const PRODUCTS_CACHE_TTL = 30 * 60 * 1000; // 30 minutes
const CACHE_VERSION = 1;

function paginate(all: Product[], page: number = 1, limit: number = 10): PaginatedResponse {
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const products = all.slice(startIndex, endIndex);
  return {
    products,
    total: all.length,
    page,
    limit,
    hasMore: endIndex < all.length,
  };
}

async function fetchAllProductsNetwork(): Promise<Product[]> {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error('Failed to fetch products');
  const allProducts: Product[] = await res.json();
  return allProducts;
}

// ------------------------------
// Existing API (kept available)
// ------------------------------
export async function fetchProducts(page: number = 1, limit: number = 10): Promise<PaginatedResponse> {
  const allProducts = await fetchAllProductsNetwork();
  return paginate(allProducts, page, limit);
}

// ------------------------------
// Offline-enabled APIs (new)
// ------------------------------
/**
 * Cache-first products with background revalidate (if online).
 * - Returns cached slice immediately when available (even offline).
 * - If no cache, tries network then caches.
 * - If network fails but stale cache exists, returns that.
 */
export async function fetchProductsCached(page: number = 1, limit: number = 10): Promise<PaginatedResponse> {
  // 1) Try fresh cache
  const { data: cached } = await cacheGet<Product[]>(PRODUCTS_CACHE_KEY, { version: CACHE_VERSION });
  if (cached && Array.isArray(cached)) {
    // background revalidate (fire-and-forget)
    NetInfo.fetch().then(async (state) => {
      if (state.isConnected) {
        try {
          const fresh = await fetchAllProductsNetwork();
          await cacheSet(PRODUCTS_CACHE_KEY, fresh, { ttlMs: PRODUCTS_CACHE_TTL, version: CACHE_VERSION });
        } catch { /* ignore bg errors */ }
      }
    });
    return paginate(cached, page, limit);
  }

  // 2) No fresh cache → try network
  try {
    const fresh = await fetchAllProductsNetwork();
    await cacheSet(PRODUCTS_CACHE_KEY, fresh, { ttlMs: PRODUCTS_CACHE_TTL, version: CACHE_VERSION });
    return paginate(fresh, page, limit);
  } catch (e) {
    // 3) Network failed → try stale cache anyway
    const { data: stale } = await cacheGet<Product[]>(PRODUCTS_CACHE_KEY, { version: CACHE_VERSION });
    if (stale && Array.isArray(stale)) {
      return paginate(stale, page, limit);
    }
    throw e;
  }
}

/**
 * Get single product using the same cache.
 * Good for product details screen (works offline after first list load).
 */
export async function getProductByIdCached(id: string): Promise<Product | null> {
  const { data: cached } = await cacheGet<Product[]>(PRODUCTS_CACHE_KEY, { version: CACHE_VERSION });
  if (cached && Array.isArray(cached)) {
    const hit = cached.find((p) => String(p.id) === String(id));
    if (hit) return hit;
  }
  // Fallback to network, then update cache
  try {
    const fresh = await fetchAllProductsNetwork();
    await cacheSet(PRODUCTS_CACHE_KEY, fresh, { ttlMs: PRODUCTS_CACHE_TTL, version: CACHE_VERSION });
    return fresh.find((p) => String(p.id) === String(id)) ?? null;
  } catch {
    return null;
  }
}
