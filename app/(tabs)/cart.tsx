import React, { useMemo } from 'react';
import { SafeAreaView, View, Text, StyleSheet, FlatList, Image, Pressable, Alert, Platform, StatusBar } from 'react-native';
import { useCartStore } from '../../store/cart';
import { Ionicons } from '@expo/vector-icons';

export default function CartScreen() {
  const items = useCartStore((s) => s.items);
  const increment = useCartStore((s) => s.increment);
  const decrement = useCartStore((s) => s.decrement);
  const remove = useCartStore((s) => s.remove);
  const clear = useCartStore((s) => s.clear);

  const list = useMemo(() => Object.values(items), [items]);
  const subtotal = useMemo(
    () => list.reduce((a, i) => a + Number(i.price) * Number(i.quantity), 0),
    [list]
  );
  const totalQty = useMemo(
    () => list.reduce((a, i) => a + Number(i.quantity), 0),
    [list]
  );

  const isEmpty = list.length === 0;

  const renderItem = ({ item }: any) => (
    <View style={styles.row}>
      <Image source={{ uri: item.image }} style={styles.thumb} />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={styles.title} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.price}>${Number(item.price).toFixed(2)}</Text>

        <View style={styles.qtyRow}>
          <Pressable
            onPress={() => decrement(item.id, 1)}
            style={({ pressed }) => [styles.qtyBtn, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Decrease quantity"
          >
            <Ionicons name="remove" size={18} />
          </Pressable>

          <Text style={styles.qtyText}>{item.quantity}</Text>

          <Pressable
            onPress={() => increment(item.id, 1)}
            style={({ pressed }) => [styles.qtyBtn, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Increase quantity"
          >
            <Ionicons name="add" size={18} />
          </Pressable>

          <Pressable
            onPress={() => remove(item.id)}
            style={({ pressed }) => [styles.removeBtn, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Remove item"
          >
            <Ionicons name="trash-outline" size={18} color="#EF4444" />
          </Pressable>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Your Cart</Text>
        {!isEmpty && (
          <Pressable
            onPress={() => {
              Alert.alert('Clear cart?', 'This will remove all items.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Clear', style: 'destructive', onPress: () => clear() },
              ]);
            }}
            style={({ pressed }) => [styles.clearBtn, pressed && styles.pressed]}
          >
            <Text style={styles.clearText}>Clear</Text>
          </Pressable>
        )}
      </View>

      {isEmpty ? (
        <View style={styles.empty}>
          <Ionicons name="cart-outline" size={64} color="#9CA3AF" />
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySub}>Add items from the Products list.</Text>
        </View>
      ) : (
        <>
          <FlatList
            data={list}
            keyExtractor={(it) => it.id}
            renderItem={renderItem}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 120 }}
          />

          <View style={styles.footer}>
            <View style={{ flex: 1 }}>
              <Text style={styles.summaryLine}>
                Items: <Text style={styles.summaryVal}>{totalQty}</Text>
              </Text>
              <Text style={styles.summaryLine}>
                Subtotal: <Text style={styles.summaryVal}>${subtotal.toFixed(2)}</Text>
              </Text>
            </View>

            <Pressable
              onPress={() => Alert.alert('Checkout', 'Implement payment flow here.')}
              style={({ pressed }) => [styles.checkoutBtn, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.checkoutText}>Checkout</Text>
            </Pressable>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0, },
  header: {
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E5E7EB',
    flexDirection: 'row', alignItems: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '700', flex: 1 },
  clearBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: '#F3F4F6' },
  clearText: { fontWeight: '600' },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#111827' },
  emptySub: { fontSize: 13, color: '#6B7280' },

  row: {
    flexDirection: 'row', gap: 12, paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E5E7EB',
  },
  thumb: { width: 72, height: 72, borderRadius: 10, backgroundColor: '#F3F4F6' },
  title: { fontSize: 15, fontWeight: '700', color: '#111827' },
  price: { fontSize: 14, fontWeight: '600', color: '#007AFF' },

  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  qtyBtn: {
    width: 32, height: 32, borderRadius: 8, backgroundColor: '#F3F4F6',
    alignItems: 'center', justifyContent: 'center',
  },
  removeBtn: { marginLeft: 'auto', paddingHorizontal: 10, paddingVertical: 6 },
  qtyText: { minWidth: 24, textAlign: 'center', fontWeight: '700' },

  footer: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 16, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#E5E7EB',
    backgroundColor: '#fff',
  },
  summaryLine: { fontSize: 14, color: '#374151' },
  summaryVal: { fontWeight: '700', color: '#111827' },

  checkoutBtn: { backgroundColor: '#111827', paddingHorizontal: 18, paddingVertical: 12, borderRadius: 10 },
  checkoutText: { color: '#fff', fontWeight: '700' },

  pressed: { opacity: 0.6 },
});
