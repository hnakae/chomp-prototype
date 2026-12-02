// 8. Business Signup · Step 4 of 4 — Web
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Icon } from '@/components/icon';

import { PrimaryPill, SignupCard, TextLink } from './signup-card';
import { R, T, W, shadowSm, useBreakpoints } from './theme';

type Item = { key: number; name: string; price: string; description: string; placeholders: [string, string, string] };

const SAMPLES: [string, string, string][] = [
  ['e.g. Spicy Vodka Rigatoni', '18.50', 'Calabrian chili cream sauce, crispy pancetta, fresh basil'],
  ['e.g. Truffle Burrata Pizza', '22.00', 'Creamy pugliese burrata, black truffle oil, wild arugula'],
  ['e.g. Crispy Brussels Sprouts', '14.00', 'Honey sriracha glaze, toasted sesame seeds'],
];

let nextKey = 3;
const makeItem = (key: number, i: number): Item => ({
  key,
  name: '',
  price: '',
  description: '',
  placeholders: SAMPLES[Math.min(i, SAMPLES.length - 1)],
});

export default function SignupMenuWeb() {
  const { sm } = useBreakpoints();
  const [items, setItems] = useState<Item[]>([makeItem(1, 0), makeItem(2, 1)]);

  const update = (key: number, field: 'name' | 'price' | 'description', value: string) =>
    setItems((prev) => prev.map((it) => (it.key === key ? { ...it, [field]: value } : it)));

  const finish = () => router.replace('/business/profile');

  return (
    <SignupCard
      step={4}
      rightLabel="Menu Setup"
      title="Build your menu"
      subtitle="Add your dishes — customers can vote on each one!">
      <View style={{ gap: 16 }}>
        {items.map((it, index) => (
          <View key={it.key} style={styles.item}>
            <View style={styles.itemHead}>
              <View style={styles.itemTitle}>
                <Text style={[T.labelMd, styles.num]}>{index + 1}</Text>
                <Text style={[T.headlineSm, { color: W.onSurface }]}>Item {index + 1}</Text>
              </View>
              {index === 0 ? (
                <Text style={[T.labelSm, styles.signature]}>Signature Dish</Text>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove item ${index + 1}`}
                  onPress={() => setItems((prev) => prev.filter((x) => x.key !== it.key))}
                  style={styles.remove}>
                  {({ hovered }) => (
                    <>
                      <Icon name="delete" size={18} color={hovered ? W.error : W.outline} />
                      <Text style={[T.labelSm, { color: hovered ? W.error : W.outline }]}>Remove</Text>
                    </>
                  )}
                </Pressable>
              )}
            </View>

            <View style={[styles.nameRow, { flexDirection: sm ? 'row' : 'column' }]}>
              <View style={{ flex: 2, gap: 6 }}>
                <Text style={[T.labelMd, { color: W.onSurface }]}>Dish name</Text>
                <TextInput
                  style={[T.bodyMd, styles.input]}
                  placeholder={it.placeholders[0]}
                  placeholderTextColor={W.outline}
                  value={it.name}
                  onChangeText={(v) => update(it.key, 'name', v)}
                />
              </View>
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={[T.labelMd, { color: W.onSurface }]}>Price</Text>
                <View style={[styles.input, styles.priceRow]}>
                  <Text style={[T.labelLg, { color: W.primary }]}>$</Text>
                  <TextInput
                    style={[T.bodyMd, styles.priceInput]}
                    placeholder={it.placeholders[1]}
                    placeholderTextColor={W.outline}
                    keyboardType="decimal-pad"
                    value={it.price}
                    onChangeText={(v) => update(it.key, 'price', v)}
                  />
                </View>
              </View>
            </View>

            <View style={{ gap: 6 }}>
              <Text style={[T.labelMd, { color: W.onSurface }]}>
                Description <Text style={[T.bodySm, { color: W.outline }]}>(optional)</Text>
              </Text>
              <TextInput
                style={[T.bodyMd, styles.input]}
                placeholder={it.placeholders[2]}
                placeholderTextColor={W.outline}
                value={it.description}
                onChangeText={(v) => update(it.key, 'description', v)}
              />
            </View>
          </View>
        ))}
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => setItems((prev) => [...prev, makeItem(nextKey++, prev.length)])}
        style={({ hovered }) => [styles.add, hovered && { backgroundColor: 'rgba(255,219,204,0.5)' }]}>
        <Icon name="add_circle" size={20} color={W.primary} />
        <Text style={[T.labelLg, { color: W.primary }]}>+ Add Menu Item</Text>
      </Pressable>

      <View style={{ gap: 16, paddingTop: 8 }}>
        <PrimaryPill label="🎉 Launch My Page!" onPress={finish} />
        <TextLink label="Skip — add menu later" onPress={finish} />
      </View>
    </SignupCard>
  );
}

const styles = StyleSheet.create({
  item: { backgroundColor: W.low, borderRadius: R.sm, padding: 20, gap: 16 },
  itemHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  itemTitle: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  num: {
    width: 28,
    height: 28,
    lineHeight: 28,
    borderRadius: 14,
    textAlign: 'center',
    backgroundColor: W.primaryFixed,
    color: W.onPrimaryFixed,
    overflow: 'hidden',
  },
  signature: {
    color: W.onSurfaceVariant,
    backgroundColor: W.container,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: R.pill,
    overflow: 'hidden',
  },
  remove: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  nameRow: { gap: 16 },
  input: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: R.sm,
    backgroundColor: W.lowest,
    color: W.onSurface,
    boxShadow: shadowSm,
    outlineStyle: 'none',
  } as object,
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  priceInput: { flex: 1, height: '100%', color: W.onSurface, outlineStyle: 'none' } as object,
  add: {
    paddingVertical: 14,
    borderRadius: R.sm,
    backgroundColor: W.container,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});
