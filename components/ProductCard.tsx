import { memo } from 'react';
import { Image, Pressable, StyleSheet, Text, View, Platform } from 'react-native';
import type { Product } from '../lib/api';

export type ProductCardProps = {
  product: Product;
  onPress?: () => void;
  accessibilityLabel?: string;
};

function ProductCardBase({ product, onPress, accessibilityLabel }: ProductCardProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? `${product.name}, $${product.price}`}
      focusable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <Image source={{ uri: product.image }} style={styles.image} resizeMode="cover" accessibilityIgnoresInvertColors />
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
        <Text style={styles.price}>${product.price.toFixed(2)}</Text>
      </View>
    </Pressable>
  );
}

export const ProductCard = memo(ProductCardBase);

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E7EB',
    ...Platform.select({ web: { cursor: 'pointer' } }),
  },
  pressed: { opacity: 0.9 },
  image: { width: '100%', aspectRatio: 1.2, backgroundColor: '#F2F2F7' },
  content: { padding: 12, gap: 6 },
  name: { fontSize: 14, fontWeight: '600', color: '#111827' },
  price: { fontSize: 16, fontWeight: '700', color: '#007AFF' },
});
