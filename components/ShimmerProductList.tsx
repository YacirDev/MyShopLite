import { memo } from 'react';
import { FlatList, useWindowDimensions } from 'react-native';
import { ShimmerProductCard } from './ShimmerProductCard';

export const ShimmerProductList = memo(() => {
  const { width } = useWindowDimensions();
  const numColumns = width >= 768 ? 2 : 1;
  
  // Create 6 shimmer cards for loading
  const shimmerData = Array.from({ length: 6 }, (_, i) => ({ id: i.toString() }));

  return (
    <FlatList
      data={shimmerData}
      key={numColumns}
      numColumns={numColumns}
      columnWrapperStyle={numColumns > 1 ? { gap: 16 } : undefined}
      contentContainerStyle={{ padding: 16, gap: 16 }}
      keyExtractor={(item) => item.id}
      renderItem={() => <ShimmerProductCard />}
    />
  );
});
