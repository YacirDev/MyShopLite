import { memo } from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';
import { LinearGradient } from 'expo-linear-gradient';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

export const ShimmerProductCard = memo(() => {
  const { width } = useWindowDimensions();
  const numColumns = width >= 768 ? 2 : 1;

  return (
    <View style={[styles.card, { flex: 1 }]}>
      <ShimmerPlaceholder
        style={styles.image}
        shimmerColors={['#F2F2F7', '#E5E7EB', '#F2F2F7']}
      />
      <View style={styles.content}>
        <ShimmerPlaceholder
          style={styles.title}
          shimmerColors={['#F2F2F7', '#E5E7EB', '#F2F2F7']}
        />
        <ShimmerPlaceholder
          style={styles.price}
          shimmerColors={['#F2F2F7', '#E5E7EB', '#F2F2F7']}
        />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E7EB',
  },
  image: {
    width: '100%',
    aspectRatio: 1.2,
  },
  content: {
    padding: 12,
    gap: 6,
  },
  title: {
    height: 16,
    borderRadius: 4,
    marginBottom: 4,
  },
  price: {
    height: 20,
    borderRadius: 4,
    width: '60%',
  },
});
