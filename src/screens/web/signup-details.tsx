// 5. Business Signup · Step 1 of 4 — Web
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { cuisines } from '@/data/mock';

import { FieldLabel, IconField, PrimaryPill, SignupCard } from './signup-card';
import { R, T, W, useBreakpoints } from './theme';

const BIO_MAX = 240;

export default function SignupDetailsWeb() {
  const { md } = useBreakpoints();
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const toggle = (c: string) => setSelected((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  const next = () => {
    if (!name.trim()) return setFeedback('Please enter your business name to continue.');
    router.push('/business/signup/photos');
  };

  return (
    <SignupCard
      step={1}
      rightLabel="Business Profile"
      title="Tell us about your business"
      subtitle="This is what customers will see on your profile">
      <View>
        <FieldLabel right={<Text style={[T.labelSm, { color: W.primary }]}>Required</Text>}>Business Name</FieldLabel>
        <IconField icon="restaurant" placeholder="e.g. Rosita's Taqueria" value={name} onChangeText={setName} />
      </View>

      <View>
        <FieldLabel
          right={
            <Text style={[T.labelSm, { color: selected.length ? W.primary : W.onSurfaceVariant }]}>
              {selected.length ? `${selected.length} selected` : 'Select one or more'}
            </Text>
          }>
          Cuisine Type
        </FieldLabel>
        <View style={styles.chips}>
          {cuisines.map(({ label }) => {
            const active = selected.includes(label);
            return (
              <Pressable
                key={label}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => toggle(label)}
                style={({ hovered }) => [
                  styles.chip,
                  hovered && !active && { backgroundColor: W.container },
                  active && styles.chipActive,
                ]}>
                <Text style={[T.labelMd, { color: active ? W.white : W.onSurface }]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View>
        <FieldLabel right={<Text style={[T.labelSm, { color: W.onSurfaceVariant }]}>{bio.length} / {BIO_MAX}</Text>}>
          Bio / Description
        </FieldLabel>
        <TextInput
          style={[T.bodyMd, styles.textarea]}
          multiline
          maxLength={BIO_MAX}
          placeholder="Share what makes your kitchen special—signature dishes, sourcing, or neighborhood vibe..."
          placeholderTextColor="rgba(90,65,54,0.6)"
          value={bio}
          onChangeText={setBio}
        />
      </View>

      <View>
        <FieldLabel>Address</FieldLabel>
        <IconField icon="location_on" placeholder="1248 Valencia St, San Francisco, CA" />
      </View>

      <View style={[styles.twoCol, { flexDirection: md ? 'row' : 'column' }]}>
        <View style={{ flex: 1 }}>
          <FieldLabel>Phone</FieldLabel>
          <IconField icon="call" placeholder="(415) 555-0192" keyboardType="phone-pad" />
        </View>
        <View style={{ flex: 1 }}>
          <FieldLabel>Website</FieldLabel>
          <IconField icon="language" placeholder="https://rositastaqueria.com" autoCapitalize="none" />
        </View>
      </View>

      <View style={{ gap: 12, paddingTop: 8 }}>
        <PrimaryPill label="Next: Add Photos →" onPress={next} />
        {feedback && <Text style={[T.bodySm, { color: W.primary, textAlign: 'center' }]}>{feedback}</Text>}
      </View>
    </SignupCard>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: R.pill, backgroundColor: W.low },
  chipActive: { backgroundColor: W.primaryContainer, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  textarea: {
    minHeight: 96,
    padding: 16,
    borderRadius: R.sm,
    backgroundColor: W.low,
    color: W.onSurface,
    textAlignVertical: 'top',
    outlineStyle: 'none',
  } as object,
  twoCol: { gap: 16 },
});
