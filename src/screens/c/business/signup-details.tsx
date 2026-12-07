// Business Signup · Step 1 of 4 — Design C: the Design A form, saved into the sign-up draft,
// plus the owner's login (needed to sign in to the dashboard later).
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useOwnerAuth } from '@/auth/session';
import { Button } from '@/components/button';
import { FieldLabel, TextField } from '@/components/form';
import { SignupHeader } from '@/components/signup-header';
import { Colors, Radius } from '@/constants/theme';
import { cuisines } from '@/data/mock';

import { defaultCover, detailsProblems, updateDraft, useDraft } from './signup-draft';

export default function BusinessDetailsStepC() {
  const d = useDraft();
  const { user: owner } = useOwnerAuth();
  // Signed in as an owner with no page yet: their login already exists.
  const hasLogin = !!owner && !owner.restaurant_id;
  const [showProblems, setShowProblems] = useState(false);
  const problems = detailsProblems(d, hasLogin);

  const next = () => {
    if (problems.length > 0) {
      setShowProblems(true);
      return;
    }
    setShowProblems(false);
    router.push('/business/signup/photos');
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scrollContent}>
        <SignupHeader step={1} title="Tell us about your business" subtitle="This is what customers will see on your profile" />
        <View style={styles.body}>
          <View>
            <FieldLabel>Business Name *</FieldLabel>
            <TextField placeholder="e.g. Rosita's Taqueria" value={d.name} onChangeText={(name) => updateDraft({ name })} />
          </View>

          <View>
            <FieldLabel>Cuisine Type *</FieldLabel>
            <View style={styles.chips}>
              {cuisines.map(({ label, emoji }) => {
                const active = d.cuisine === label;
                return (
                  <Pressable
                    key={label}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    onPress={() =>
                      // Changing cuisine also moves an untouched cover photo to the new default.
                      updateDraft((prev) => ({
                        cuisine: label,
                        emoji,
                        image: prev.image && prev.image !== defaultCover(prev.cuisine) ? prev.image : defaultCover(label),
                      }))
                    }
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
            <TextField
              multiline
              placeholder="Tell people what makes your spot special..."
              value={d.description}
              onChangeText={(description) => updateDraft({ description })}
            />
          </View>

          <View>
            <FieldLabel>Address *</FieldLabel>
            <TextField placeholder="123 Court St NE, Salem, OR" value={d.address} onChangeText={(address) => updateDraft({ address })} />
          </View>

          <View style={styles.row}>
            <View style={styles.flex}>
              <FieldLabel>Phone</FieldLabel>
              <TextField placeholder="(503) 555-0100" keyboardType="phone-pad" value={d.phone} onChangeText={(phone) => updateDraft({ phone })} />
            </View>
            <View style={styles.flex}>
              <FieldLabel>Website</FieldLabel>
              <TextField
                placeholder="yoursite.com"
                keyboardType="url"
                autoCapitalize="none"
                value={d.website}
                onChangeText={(website) => updateDraft({ website })}
              />
            </View>
          </View>

          {hasLogin ? (
            <View style={styles.loginBox}>
              <Text style={styles.loginTitle}>🔐 Your login</Text>
              <Text style={styles.loginHint}>Signed in as {owner.email}. Finish your page to open your dashboard.</Text>
            </View>
          ) : (
          <View style={styles.loginBox}>
            <Text style={styles.loginTitle}>🔐 Your login</Text>
            <Text style={styles.loginHint}>You’ll use this to sign in to your business dashboard.</Text>
            <View>
              <FieldLabel>Owner Email *</FieldLabel>
              <TextField
                placeholder="you@yourbusiness.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                value={d.email}
                onChangeText={(email) => updateDraft({ email })}
                style={styles.whiteField}
              />
            </View>
            <View>
              <FieldLabel>Password *</FieldLabel>
              <TextField
                placeholder="At least 6 characters"
                secureTextEntry
                autoComplete="new-password"
                value={d.password}
                onChangeText={(password) => updateDraft({ password })}
                style={styles.whiteField}
              />
            </View>
          </View>
          )}

          {showProblems && problems.length > 0 && (
            <View style={styles.problems} accessibilityRole="alert">
              {problems.map((p) => (
                <Text key={p} style={styles.problem}>
                  • {p}
                </Text>
              ))}
            </View>
          )}

          <Button label="Next: Add Photos →" style={styles.next} textStyle={styles.nextText} onPress={next} />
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
  loginBox: { backgroundColor: Colors.surfaceMuted, borderRadius: Radius.lg, padding: 16, gap: 14 },
  loginTitle: { fontSize: 15, fontWeight: '700', color: Colors.textBody },
  loginHint: { fontSize: 12, color: Colors.textMuted, marginTop: -8 },
  whiteField: { backgroundColor: Colors.white },
  problems: { backgroundColor: '#FFF1EE', borderRadius: Radius.md, padding: 12, gap: 4 },
  problem: { fontSize: 13, color: '#B42318', fontWeight: '500' },
  next: { minHeight: 52, marginTop: 8 },
  nextText: { fontSize: 14 },
});
