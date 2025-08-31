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

const PRODUCTS_CACHE_KEY = 'cache:products:all';
const PRODUCTS_CACHE_TTL = 30 * 60 * 1000; 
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

export async function fetchProducts(page: number = 1, limit: number = 10): Promise<PaginatedResponse> {
  const allProducts = await fetchAllProductsNetwork();
  return paginate(allProducts, page, limit);
}

export async function fetchProductsCached(page: number = 1, limit: number = 10): Promise<PaginatedResponse> {
  const { data: cached } = await cacheGet<Product[]>(PRODUCTS_CACHE_KEY, { version: CACHE_VERSION });
  if (cached && Array.isArray(cached)) {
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
  try {
    const fresh = await fetchAllProductsNetwork();
    await cacheSet(PRODUCTS_CACHE_KEY, fresh, { ttlMs: PRODUCTS_CACHE_TTL, version: CACHE_VERSION });
    return paginate(fresh, page, limit);
  } catch (e) {
    const { data: stale } = await cacheGet<Product[]>(PRODUCTS_CACHE_KEY, { version: CACHE_VERSION });
    if (stale && Array.isArray(stale)) {
      return paginate(stale, page, limit);
    }
    throw e;
  }
}

export async function getProductByIdCached(id: string): Promise<Product | null> {
  const { data: cached } = await cacheGet<Product[]>(PRODUCTS_CACHE_KEY, { version: CACHE_VERSION });
  if (cached && Array.isArray(cached)) {
    const hit = cached.find((p) => String(p.id) === String(id));
    if (hit) return hit;
  }
  try {
    const fresh = await fetchAllProductsNetwork();
    await cacheSet(PRODUCTS_CACHE_KEY, fresh, { ttlMs: PRODUCTS_CACHE_TTL, version: CACHE_VERSION });
    return fresh.find((p) => String(p.id) === String(id)) ?? null;
  } catch {
    return null;
  }
}
