// 8. Business Signup · Step 4 of 4
import { router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { SignupHeader } from '@/components/signup-header';
import { Colors, Radius } from '@/constants/theme';

type MenuItem = { key: number; name: string; description: string; price: string };

let nextKey = 3;
const emptyItem = (key: number): MenuItem => ({ key, name: '', description: '', price: '' });

export default function BusinessMenuStep() {
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<MenuItem[]>([emptyItem(1), emptyItem(2)]);

  const update = (key: number, field: keyof Omit<MenuItem, 'key'>, value: string) =>
    setItems((prev) => prev.map((it) => (it.key === key ? { ...it, [field]: value } : it)));

  const finish = () => router.replace('/business/profile');

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scrollContent}>
        <SignupHeader
          step={4}
          title="Build your menu"
          subtitle="Add your dishes — customers can vote on each one!"
        />
        <View style={[styles.body, { paddingBottom: insets.bottom + 16 }]}>
          {items.map((item, index) => (
            <View key={item.key} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.itemLabel}>Item {index + 1}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove item ${index + 1}`}
                  hitSlop={10}
                  onPress={() => setItems((prev) => prev.filter((it) => it.key !== item.key))}>
                  <Text style={styles.remove}>×</Text>
                </Pressable>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Dish name (e.g. Al Pastor Tacos)"
                placeholderTextColor={Colors.textSubtle}
                value={item.name}
                onChangeText={(v) => update(item.key, 'name', v)}
              />
              <TextInput
                style={styles.input}
                placeholder="Description (optional)"
                placeholderTextColor={Colors.textSubtle}
                value={item.description}
                onChangeText={(v) => update(item.key, 'description', v)}
              />
              <TextInput
                style={[styles.input, styles.price]}
                placeholder="Price e.g. $4.50"
                placeholderTextColor={Colors.textSubtle}
                keyboardType="decimal-pad"
                value={item.price}
                onChangeText={(v) => update(item.key, 'price', v)}
              />
            </View>
          ))}

          <Button
            label="+ Add Menu Item"
            variant="dashed"
            onPress={() => setItems((prev) => [...prev, emptyItem(nextKey++)])}
          />
          <Button label="🎉 Launch My Page!" style={styles.launch} onPress={finish} />
          <Button label="Skip — add menu later" variant="text" onPress={finish} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.white },
  scrollContent: { flexGrow: 1 },
  body: { paddingHorizontal: 16, paddingTop: 20, gap: 14 },
  card: { backgroundColor: Colors.surfaceMuted, borderRadius: Radius.lg, padding: 14, gap: 10 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: Colors.textMuted,
    textTransform: 'uppercase',
  },
  remove: { fontSize: 20, color: Colors.textMuted, lineHeight: 20 },
  input: {
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    color: Colors.textBody,
  },
  price: { width: 144 },
  launch: { borderRadius: Radius.lg, minHeight: 52 },
});
