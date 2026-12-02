// 5. Business Signup · Step 1 of 4
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { FieldLabel, TextField } from '@/components/form';
import { SignupHeader } from '@/components/signup-header';
import { Colors, Radius } from '@/constants/theme';
import { cuisines } from '@/data/mock';

export default function BusinessDetailsStep() {
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (label: string) =>
    setSelected((prev) => (prev.includes(label) ? prev.filter((c) => c !== label) : [...prev, label]));

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scrollContent}>
        <SignupHeader
          step={1}
          title="Tell us about your business"
          subtitle="This is what customers will see on your profile"
        />
        <View style={styles.body}>
          <View>
            <FieldLabel>Business Name *</FieldLabel>
            <TextField placeholder="e.g. Rosita's Taqueria" />
          </View>

          <View>
            <FieldLabel>Cuisine Type *</FieldLabel>
            <View style={styles.chips}>
              {cuisines.map(({ label, emoji }) => {
                const active = selected.includes(label);
                return (
                  <Pressable
                    key={label}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => toggle(label)}
                    style={[styles.chip, active && styles.chipActive]}>
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {emoji} {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View>
            <FieldLabel>Bio / Description</FieldLabel>
            <TextField multiline placeholder="Tell people what makes your spot special..." />
          </View>

          <View>
            <FieldLabel>Address</FieldLabel>
            <TextField placeholder="123 Main St, Portland, OR" />
          </View>

          <View style={styles.row}>
            <View style={styles.flex}>
              <FieldLabel>Phone</FieldLabel>
              <TextField placeholder="(503) 555-0100" keyboardType="phone-pad" />
            </View>
            <View style={styles.flex}>
              <FieldLabel>Website</FieldLabel>
              <TextField placeholder="yoursite.com" keyboardType="url" autoCapitalize="none" />
            </View>
          </View>

          <Button
            label="Next: Add Photos →"
            style={styles.next}
            textStyle={styles.nextText}
            onPress={() => router.push('/business/signup/photos')}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.white },
  scrollContent: { flexGrow: 1 },
  body: { padding: 20, gap: 20 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 2 },
  chip: {
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  chipActive: { backgroundColor: '#FFF0E5', borderColor: Colors.orange },
  chipText: { fontSize: 12, fontWeight: '600', color: Colors.textBody },
  chipTextActive: { color: Colors.orangeChipText },
  row: { flexDirection: 'row', gap: 12 },
  flex: { flex: 1 },
  next: { minHeight: 52, marginTop: 8 },
  nextText: { fontSize: 14 },
});
