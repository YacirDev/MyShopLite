import { memo } from 'react';
import { Pressable, StyleSheet, Text, ActivityIndicator } from 'react-native';

export type LoadMoreButtonProps = {
  onPress: () => void;
  loading?: boolean;
  hasMore?: boolean;
};

export const LoadMoreButton = memo(({ onPress, loading = false, hasMore = true }: LoadMoreButtonProps) => {
  if (!hasMore) {
    return (
      <Text style={styles.endText}>You've reached the end! 🎉</Text>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={loading ? 'Loading more products' : 'Load more products'}
    >
      {loading ? (
        <ActivityIndicator color="#007AFF" size="small" />
      ) : (
        <Text style={styles.text}>Load More Products</Text>
      )}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  button: {
    marginHorizontal: 16,
    marginVertical: 16,
    padding: 16,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
  text: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  endText: {
    textAlign: 'center',
    color: '#8E8E93',
    fontSize: 14,
    padding: 16,
  },
});
