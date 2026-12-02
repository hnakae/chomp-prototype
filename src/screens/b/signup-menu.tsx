// 8. Business Signup · Step 4 of 4 — Design B
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';

import { B, T } from './theme';
import { NavBar, TextButton } from './ui';

type Dish = { key: number; name: string; description: string; price: string; tag: string; label: string; labelIcon: IconName };

let nextKey = 3;

export default function SignupMenuB() {
  const insets = useSafeAreaInsets();
  const [dishes, setDishes] = useState<Dish[]>([
    {
      key: 1,
      name: 'Smoky Al Pastor Tacos',
      description: '24h marinated pork, roasted pineapple, cilantro & lime',
      price: '4.50',
      tag: '🌮 Street Food',
      label: 'Signature Pick',
      labelIcon: 'local_fire_department',
    },
    {
      key: 2,
      name: 'Horchata Cold Brew',
      description: 'Housemade cinnamon rice milk layered with slow-drip coffee',
      price: '5.25',
      tag: '☕ Drinks',
      label: 'Fan Favorite',
      labelIcon: 'star',
    },
  ]);

  const update = (key: number, field: 'name' | 'description' | 'price', value: string) =>
    setDishes((prev) => prev.map((d) => (d.key === key ? { ...d, [field]: value } : d)));

  // Keep at least one dish card, like the design.
  const remove = (key: number) => setDishes((prev) => (prev.length > 1 ? prev.filter((d) => d.key !== key) : prev));

  const add = () =>
    setDishes((prev) => [
      ...prev,
      { key: nextKey++, name: '', description: '', price: '', tag: '✨ House Special', label: 'Fresh Item', labelIcon: 'stars' },
    ]);

  const finish = () => router.replace('/business/profile');

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ paddingTop: insets.top }}>
        <NavBar title="Business Signup" />
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: insets.bottom + 24, gap: 16 }}>
        <View style={[styles.pad, { gap: 8, paddingTop: 4 }]}>
          <View style={styles.rowBetween}>
            <View style={styles.milestone}>
              <Icon name="verified" size={18} color={B.primary} />
              <Text style={[T.subheadline, { color: B.primary, fontWeight: '600' }]}>Final Milestone</Text>
            </View>
            <Text style={[T.caption1, styles.stepPill]}>Step 4 of 4</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={styles.progressFill} />
          </View>
        </View>

        <View style={styles.pad}>
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={[T.title1, { color: B.onSurface }]}>Build your menu</Text>
              <Text style={[T.subheadline, { color: B.onSurfaceVariant, marginTop: 4 }]}>
                Add your star dishes — local foodies can vote and hype each one!
              </Text>
            </View>
            <View style={styles.menuBadge}>
              <Icon name="restaurant_menu" size={28} color={B.primaryContainer} />
            </View>
          </View>
          <View style={styles.secret}>
            <View style={styles.secretIcon}>
              <Icon name="thumb_up" size={18} color={B.onSecondaryContainer} />
            </View>
            <Text style={[T.footnote, { color: B.onSurface, flex: 1 }]}>
              <Text style={{ color: B.primaryContainer, fontWeight: '600' }}>Chomp secret:</Text> Spots with at least 2
              dishes unlock verified diner badges instantly.
            </Text>
          </View>
        </View>

        <View style={[styles.pad, { gap: 12 }]}>
          {dishes.map((d, index) => (
            <View key={d.key} style={styles.dishCard}>
              <View style={styles.rowBetween}>
                <View style={styles.dishMeta}>
                  <Text style={[T.caption2, styles.itemBadge]}>ITEM {index + 1}</Text>
                  <Icon name={d.labelIcon} size={14} color={B.outline} />
                  <Text style={[T.caption1, { color: B.outline }]}>{d.label}</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove item ${index + 1}`}
                  onPress={() => remove(d.key)}
                  style={styles.removeBtn}>
                  <Icon name="close" size={18} color={B.outline} />
                </Pressable>
              </View>

              <Field label="Dish Name">
                <View style={styles.inputRow}>
                  <TextInput
                    style={[T.body, styles.inputBare]}
                    placeholder="e.g. Al Pastor Tacos"
                    placeholderTextColor="rgba(143,112,101,0.7)"
                    value={d.name}
                    onChangeText={(v) => update(d.key, 'name', v)}
                  />
                  {d.name.trim().length > 0 && <Icon name="check_circle" size={20} color={B.secondary} />}
                </View>
              </Field>
              <Field label="Description (optional)">
                <TextInput
                  style={[T.body, styles.input]}
                  placeholder="Flavors, secrets, or dietary notes"
                  placeholderTextColor="rgba(143,112,101,0.7)"
                  value={d.description}
                  onChangeText={(v) => update(d.key, 'description', v)}
                />
              </Field>
              <View style={styles.twoCol}>
                <Field label="Price" style={{ flex: 1 }}>
                  <View style={styles.inputRow}>
                    <Text style={[T.headline, { color: B.primaryContainer }]}>$</Text>
                    <TextInput
                      style={[T.headline, styles.inputBare]}
                      placeholder="0.00"
                      placeholderTextColor="rgba(143,112,101,0.7)"
                      keyboardType="decimal-pad"
                      value={d.price}
                      onChangeText={(v) => update(d.key, 'price', v)}
                    />
                  </View>
                </Field>
                <Field label="Badge Tag" style={{ flex: 1 }}>
                  <Pressable accessibilityRole="button" style={[styles.inputRow, { justifyContent: 'space-between' }]}>
                    <Text style={[T.subheadline, { color: B.primaryContainer, fontWeight: '500' }]} numberOfLines={1}>
                      {d.tag}
                    </Text>
                    <Icon name="expand_more" size={16} color={B.outline} />
                  </Pressable>
                </Field>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.pad}>
          <Pressable
            accessibilityRole="button"
            onPress={add}
            style={({ pressed }) => [styles.addBtn, pressed && { transform: [{ scale: 0.98 }] }]}>
            <View style={styles.addCircle}>
              <Icon name="add" size={18} color={B.white} />
            </View>
            <Text style={[T.headline, { color: B.primary }]}>Add Menu Item</Text>
          </Pressable>
        </View>

        <View style={styles.pad}>
          <View style={styles.voting}>
            <View style={styles.votingIcon}>
              <Icon name="how_to_vote" size={20} color={B.primaryContainer} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[T.subheadline, { color: B.onSurface, fontWeight: '600' }]}>Live voting is enabled</Text>
              <Text style={[T.caption1, { color: B.onSurfaceVariant }]} numberOfLines={1}>
                Every item gets community upvotes on your profile
              </Text>
            </View>
            <Text style={[T.caption2, styles.auto]}>AUTO</Text>
          </View>
        </View>

        <View style={[styles.pad, { gap: 8 }]}>
          <Pressable
            accessibilityRole="button"
            onPress={finish}
            style={({ pressed }) => [styles.launch, pressed && { transform: [{ scale: 0.97 }] }]}>
            <Icon name="celebration" size={22} color={B.white} />
            <Text style={[T.headline, { color: B.white }]}>Launch My Page!</Text>
          </Pressable>
          <TextButton label="Skip — add menu later" onPress={finish} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, children, style }: { label: string; children: React.ReactNode; style?: object }) {
  return (
    <View style={[{ gap: 4 }, style]}>
      <Text style={[T.caption1, { color: B.onSurfaceVariant, fontWeight: '600' }]}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.grouped },
  pad: { paddingHorizontal: 16 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  milestone: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  stepPill: {
    color: B.primaryContainer,
    fontWeight: '600',
    backgroundColor: B.citrusFill,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressTrack: { height: 8, borderRadius: 4, backgroundColor: B.high, padding: 2 },
  progressFill: { flex: 1, borderRadius: 4, backgroundColor: B.primaryContainer },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  menuBadge: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: B.citrusFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secret: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: B.lowest,
    boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
  },
  secretIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: B.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dishCard: { backgroundColor: B.lowest, borderRadius: 16, padding: 16, gap: 12, boxShadow: '0 1px 2px rgba(0,0,0,0.06)' },
  dishMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  itemBadge: {
    color: B.primaryContainer,
    fontWeight: '700',
    letterSpacing: 0.8,
    backgroundColor: B.citrusFill,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
    marginRight: 2,
  },
  removeBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: B.low,
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 44,
  },
  inputBare: { flex: 1, color: B.onSurface, paddingVertical: 10 },
  input: { backgroundColor: B.low, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, color: B.onSurface },
  twoCol: { flexDirection: 'row', gap: 12 },
  addBtn: {
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: B.citrusFill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: B.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voting: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 16, backgroundColor: B.low },
  votingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: B.lowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  auto: {
    color: B.onSecondaryContainer,
    fontWeight: '700',
    backgroundColor: B.secondaryContainer,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    overflow: 'hidden',
  },
  launch: {
    height: 56,
    borderRadius: 16,
    backgroundColor: B.primaryContainer,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    boxShadow: '0 4px 10px rgba(255,96,0,0.3)',
  },
});
