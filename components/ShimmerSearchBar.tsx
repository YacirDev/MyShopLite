import { memo } from 'react';
import { View, StyleSheet } from 'react-native';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';
import { LinearGradient } from 'expo-linear-gradient';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

export const ShimmerSearchBar = memo(() => {
  return (
    <View style={styles.container}>
      <ShimmerPlaceholder
        style={styles.searchBar}
        shimmerColors={['#F2F2F7', '#E5E7EB', '#F2F2F7']}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginBottom: 8,
  },
  searchBar: {
    height: 44,
    borderRadius: 8,
  },
});
