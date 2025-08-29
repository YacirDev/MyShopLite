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

// Simulate pagination with the mock API
export async function fetchProducts(page: number = 1, limit: number = 10): Promise<PaginatedResponse> {
  const res = await fetch(API_URL);
  if (!res.ok) {
    throw new Error('Failed to fetch products');
  }
  
  const allProducts: Product[] = await res.json();
  
  // Simulate pagination on client side
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const products = allProducts.slice(startIndex, endIndex);
  
  return {
    products,
    total: allProducts.length,
    page,
    limit,
    hasMore: endIndex < allProducts.length,
  };
}
