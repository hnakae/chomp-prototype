// 5. Business Signup · Step 1 of 4 — Design B
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { cuisines } from '@/data/mock';
import { bImages } from '@/data/mock-b';

import { B, T } from './theme';
import { Card, NavBar, PrimaryButton, StepProgress } from './ui';

const BIO_MAX = 240;
const MAX_CUISINES = 3;

export default function SignupDetailsB() {
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<string[]>(['Mexican']);
  const [name, setName] = useState("Rosita's Taqueria");
  const [bio, setBio] = useState('Family-owned spot serving handmade masa tacos, birria, and fresh horchata daily!');

  const toggle = (label: string) =>
    setSelected((prev) =>
      prev.includes(label)
        ? prev.filter((c) => c !== label)
        : prev.length < MAX_CUISINES
          ? [...prev, label]
          : prev,
    );

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ paddingTop: insets.top }}>
        <NavBar title="Business Signup" />
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={styles.intro}>
          <StepProgress
            step={1}
            trailing={
              <View style={styles.eta}>
                <Icon name="bolt" size={14} color={B.primary} />
                <Text style={[T.footnote, { color: B.outline }]}>Takes ~2 mins</Text>
              </View>
            }
          />
          <Text style={[T.title2, { color: B.onSurface, marginTop: 8 }]}>Tell us about your business</Text>
          <Text style={[T.subheadline, { color: B.onSurfaceVariant, marginTop: 4 }]}>
            This is what hungry locals will see first on their discovery feed.
          </Text>
        </View>

        <View style={styles.body}>
          <Card style={styles.cardPad}>
            <FieldLabel required>Business Name</FieldLabel>
            <View style={styles.inputRow}>
              <TextInput
                style={[T.body, styles.inputBare]}
                placeholder="e.g. Rosita's Taqueria"
                placeholderTextColor={B.outline}
                value={name}
                onChangeText={setName}
              />
              {name.trim().length > 0 && <Icon name="check_circle" size={20} color={B.secondary} />}
            </View>

            <View style={[styles.labelRow, { marginTop: 8 }]}>
              <FieldLabel required>Cuisine Type</FieldLabel>
              <Text style={[T.caption1, { color: B.onSurfaceVariant }]}>Pick up to 3</Text>
            </View>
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
                    <Text style={[T.subheadline, { color: active ? B.white : B.onSurface }]}>
                      {emoji} {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Card>

          <Card style={styles.cardPad}>
            <View style={styles.labelRow}>
              <FieldLabel>Bio / Description</FieldLabel>
              <Text style={[T.caption1, styles.counter, bio.length >= BIO_MAX - 10 && styles.counterWarn]}>
                {bio.length} / {BIO_MAX}
              </Text>
            </View>
            <TextInput
              style={[T.body, styles.input, styles.textarea]}
              placeholder="Tell people what makes your spot special..."
              placeholderTextColor={B.outline}
              multiline
              maxLength={BIO_MAX}
              value={bio}
              onChangeText={setBio}
            />
          </Card>

          <Card style={styles.cardPad}>
            <FieldLabel required>Address</FieldLabel>
            <IconInput icon="location_on" iconColor={B.primaryContainer} placeholder="Search address..." defaultValue="123 Main St, Portland, OR" />
            <View style={styles.map}>
              <Image source={bImages.signupMap} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} />
              <View style={styles.mapPill}>
                <View style={styles.mapDot} />
                <Text style={[T.caption2, { color: B.onSurface, fontWeight: '500' }]}>
                  Pins directly on your neighborhood map
                </Text>
              </View>
            </View>
          </Card>

          <Card>
            <View style={styles.cardPad}>
              <FieldLabel>Phone Number</FieldLabel>
              <IconInput icon="call" placeholder="(503) 555-0192" defaultValue="(503) 555-0192" keyboardType="phone-pad" />
            </View>
            <View style={styles.innerSep} />
            <View style={styles.cardPad}>
              <FieldLabel>Website or Menu Link</FieldLabel>
              <IconInput icon="language" placeholder="e.g. rositaspdx.com" defaultValue="https://rositaspdx.com" keyboardType="url" />
            </View>
          </Card>

          <View style={styles.callout}>
            <View style={styles.calloutIcon}>
              <Icon name="restaurant" size={22} color={B.white} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[T.headline, { color: B.onPrimaryFixed }]}>Taste-makers are waiting</Text>
              <Text style={[T.footnote, { color: B.onPrimaryFixedVariant }]}>
                Over 1,200 foodies near Portland opened the app today.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 8 }]}>
        <PrimaryButton label="Next: Add Photos" onPress={() => router.push('/business/signup/photos')} />
      </View>
    </KeyboardAvoidingView>
  );
}

function FieldLabel({ children, required }: { children: string; required?: boolean }) {
  return (
    <Text style={[T.caption2, styles.fieldLabel]}>
      {children.toUpperCase()}
      {required && <Text style={{ color: B.primary }}> *</Text>}
    </Text>
  );
}

function IconInput(props: {
  icon: IconName;
  iconColor?: string;
  placeholder: string;
  defaultValue?: string;
  keyboardType?: 'phone-pad' | 'url';
}) {
  return (
    <View style={styles.inputRow}>
      <Icon name={props.icon} size={20} color={props.iconColor ?? B.outline} />
      <TextInput
        style={[T.body, styles.inputBare]}
        placeholder={props.placeholder}
        placeholderTextColor={B.outline}
        defaultValue={props.defaultValue}
        keyboardType={props.keyboardType}
        autoCapitalize={props.keyboardType === 'url' ? 'none' : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.grouped },
  intro: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundImage: 'linear-gradient(180deg, rgba(255,219,206,0.4) 0%, rgba(255,219,206,0) 100%)',
  },
  eta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  body: { paddingHorizontal: 16, gap: 16 },
  cardPad: { padding: 12, gap: 6 },
  fieldLabel: { color: B.outline, letterSpacing: 0.8 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: B.low,
    borderRadius: 8,
    paddingHorizontal: 12,
    minHeight: 44,
  },
  inputBare: { flex: 1, color: B.onSurface, paddingVertical: 10 },
  input: { backgroundColor: B.low, borderRadius: 8, padding: 12, color: B.onSurface },
  textarea: { minHeight: 88, textAlignVertical: 'top' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: B.low },
  chipActive: { backgroundColor: B.primaryContainer, boxShadow: '0 1px 2px rgba(0,0,0,0.12)' },
  counter: {
    color: B.onSurfaceVariant,
    backgroundColor: B.container,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: 'hidden',
  },
  counterWarn: { color: B.error, backgroundColor: '#FFDAD6' },
  map: { height: 96, borderRadius: 8, overflow: 'hidden', justifyContent: 'flex-end', padding: 8, marginTop: 6 },
  mapPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(250,249,254,0.92)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  mapDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: B.secondary },
  innerSep: { height: 1, backgroundColor: B.container, marginHorizontal: 12 },
  callout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,219,206,0.3)',
  },
  calloutIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: B.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 8,
    backgroundColor: 'rgba(242,242,247,0.95)',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: B.separator,
  },
});
