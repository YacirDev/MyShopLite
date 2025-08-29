import { memo } from 'react';
import { View, StyleSheet } from 'react-native';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';
import { LinearGradient } from 'expo-linear-gradient';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

export const ShimmerProductDetails = memo(() => {
  return (
    <View style={styles.container}>
      <ShimmerPlaceholder
        style={styles.image}
        shimmerColors={['#F2F2F7', '#E5E7EB', '#F2F2F7']}
      />
      <View style={styles.content}>
        <ShimmerPlaceholder
          style={styles.name}
          shimmerColors={['#F2F2F7', '#E5E7EB', '#F2F2F7']}
        />
        <ShimmerPlaceholder
          style={styles.price}
          shimmerColors={['#F2F2F7', '#E5E7EB', '#F2F2F7']}
        />
        <ShimmerPlaceholder
          style={styles.description}
          shimmerColors={['#F2F2F7', '#E5E7EB', '#F2F2F7']}
        />
        <ShimmerPlaceholder
          style={styles.description}
          shimmerColors={['#F2F2F7', '#E5E7EB', '#F2F2F7']}
        />
        <ShimmerPlaceholder
          style={styles.button}
          shimmerColors={['#F2F2F7', '#E5E7EB', '#F2F2F7']}
        />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  image: {
    width: '100%',
    aspectRatio: 1.2,
  },
  content: {
    padding: 16,
    gap: 12,
  },
  name: {
    height: 24,
    borderRadius: 4,
  },
  price: {
    height: 20,
    borderRadius: 4,
    width: '40%',
  },
  description: {
    height: 16,
    borderRadius: 4,
  },
  button: {
    height: 48,
    borderRadius: 8,
    marginTop: 8,
  },
});
