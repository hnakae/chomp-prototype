// Business Signup · Step 4 of 4 — Design C: the Design A menu builder. "Launch My Page!" creates
// the owner's login, then saves the restaurant: it shows up in diner search right away. When the
// email must be confirmed first, the code screen launches the page once the code checks out.
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { createBusinessAccount, launchBusiness, useOwnerAuth } from '@/auth/session';
import { Button } from '@/components/button';
import { SignupHeader } from '@/components/signup-header';
import { showToast } from '@/components/toast';
import { Colors, Radius } from '@/constants/theme';

import { detailsProblems, emptyDish, resetDraft, toNewBusiness, updateDraft, useDraft, type DraftDish } from './signup-draft';

export default function BusinessMenuStepC() {
  const insets = useSafeAreaInsets();
  const d = useDraft();
  const { user: owner } = useOwnerAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (key: number, field: keyof Omit<DraftDish, 'key'>, value: string) =>
    updateDraft((prev) => ({ dishes: prev.dishes.map((it) => (it.key === key ? { ...it, [field]: value } : it)) }));

  const launch = async (withMenu: boolean) => {
    if (busy) return;
    const problems = detailsProblems(d, !!owner && !owner.restaurant_id);
    if (problems.length > 0) {
      setError(`${problems[0]} Go back to Step 1 to fix it.`);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const business = toNewBusiness(d, withMenu);
      // Signed in as an owner who hasn't launched a page yet (e.g. they confirmed their email
      // and then reopened the app): just create the page.
      if (owner && !owner.restaurant_id) {
        await launchBusiness(business);
      } else if ((await createBusinessAccount({ email: d.email, password: d.password }, business)) === 'confirm') {
        router.push({ pathname: '/verify-email', params: { email: d.email.trim(), next: withMenu ? 'launch' : 'launch-no-menu' } });
        setBusy(false);
        return;
      }
      showToast(`${business.name} is live on Chomp!`, '🎉');
      router.replace('/business/dashboard');
      resetDraft();
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not launch your page. Try again.';
      setError(message.includes('email') ? `${message} Go back to Step 1 to change it.` : message);
      setBusy(false);
    }
  };

  const named = d.dishes.filter((x) => x.name.trim()).length;

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scrollContent}>
        <SignupHeader step={4} title="Build your menu" subtitle="Add your dishes — customers can rate each one!" />
        <View style={[styles.body, { paddingBottom: insets.bottom + 16 }]}>
          {d.dishes.map((item, index) => (
            <View key={item.key} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.itemLabel}>Item {index + 1}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove item ${index + 1}`}
                  hitSlop={10}
                  onPress={() => updateDraft((prev) => ({ dishes: prev.dishes.filter((it) => it.key !== item.key) }))}>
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
            onPress={() => updateDraft((prev) => ({ dishes: [...prev.dishes, emptyDish()] }))}
          />

          {error ? (
            <Text style={styles.error} accessibilityRole="alert">
              {error}
            </Text>
          ) : null}

          <Button
            label={busy ? 'Launching…' : named > 0 ? `🎉 Launch My Page! (${named} ${named === 1 ? 'dish' : 'dishes'})` : '🎉 Launch My Page!'}
            style={[styles.launch, busy && { opacity: 0.7 }]}
            onPress={() => launch(true)}
          />
          <Button label="Skip — add menu later" variant="text" onPress={() => launch(false)} />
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
  error: {
    backgroundColor: '#FFF1EE',
    color: '#B42318',
    borderRadius: Radius.md,
    padding: 12,
    fontSize: 13,
    fontWeight: '500',
  },
  launch: { borderRadius: Radius.lg, minHeight: 52 },
});
