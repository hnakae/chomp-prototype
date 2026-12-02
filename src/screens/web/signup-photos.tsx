// 6. Business Signup · Step 2 of 4 — Web
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';

import { FieldLabel, PrimaryPill, SignupCard, TextLink } from './signup-card';
import { R, T, W, shadowSm } from './theme';

export default function SignupPhotosWeb() {
  const next = () => router.push('/business/signup/hours');

  return (
    <SignupCard
      step={2}
      rightLabel="50% Complete"
      title="Add your photos"
      subtitle="Great photos = more followers. Add your logo & food photos.">
      <View>
        <FieldLabel right={<Hint>Square 1:1 recommended</Hint>}>Business Logo / Profile Picture</FieldLabel>
        <Pressable accessibilityRole="button" accessibilityLabel="Upload business logo">
          {({ hovered }) => (
            <View style={[styles.drop, styles.logoDrop, hovered && styles.dropHover]}>
              <View style={styles.logoCircle}>
                <Icon name="add_a_photo" size={28} color={W.primaryContainer} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[T.labelLg, { color: hovered ? W.primary : W.onSurface }]}>Upload business logo</Text>
                <Text style={[T.bodySm, { color: W.onSurfaceVariant }]} numberOfLines={1}>
                  PNG, JPG or WEBP up to 5MB
                </Text>
              </View>
              <Text style={[T.labelMd, styles.chooseFile, hovered && styles.chooseFileHover]}>Choose file</Text>
            </View>
          )}
        </Pressable>
      </View>

      <View>
        <FieldLabel right={<Hint>16:9 landscape recommended</Hint>}>Cover / Banner Photo</FieldLabel>
        <Pressable accessibilityRole="button" accessibilityLabel="Upload cover photo">
          {({ hovered }) => (
            <View style={[styles.drop, styles.coverDrop, hovered && styles.dropHover]}>
              <View style={styles.coverCircle}>
                <Icon name="panorama" size={24} color={W.primaryContainer} />
              </View>
              <Text style={[T.labelLg, { color: hovered ? W.primary : W.onSurface, textAlign: 'center' }]}>
                Drag & drop or click to upload cover photo
              </Text>
              <Text style={[T.bodySm, { color: W.onSurfaceVariant, textAlign: 'center' }]}>
                Showcase your storefront, dining room, or signature spread
              </Text>
            </View>
          )}
        </Pressable>
      </View>

      <View>
        <FieldLabel right={<Hint>Up to 3 dishes</Hint>}>Food Photos (Optional)</FieldLabel>
        <View style={styles.grid}>
          {[1, 2, 3].map((n) => (
            <Pressable key={n} accessibilityRole="button" accessibilityLabel={`Add dish photo ${n}`} style={{ flex: 1 }}>
              {({ hovered }) => (
                <View style={[styles.drop, styles.slot, hovered && styles.dropHover]}>
                  <Icon name="add" size={28} color={hovered ? W.primary : W.onSurfaceVariant} />
                  <Text style={[T.labelSm, { color: hovered ? W.primary : W.onSurfaceVariant }]}>Add Dish</Text>
                </View>
              )}
            </Pressable>
          ))}
        </View>
      </View>

      <View style={{ gap: 12, paddingTop: 8 }}>
        <PrimaryPill label="Next: Set Your Hours →" onPress={next} />
        <TextLink label="Skip for now" onPress={next} />
      </View>
    </SignupCard>
  );
}

function Hint({ children }: { children: string }) {
  return <Text style={[T.labelSm, { color: W.onSurfaceVariant }]}>{children}</Text>;
}

const styles = StyleSheet.create({
  drop: {
    borderRadius: R.sm,
    backgroundColor: W.low,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: W.outlineVariant,
  },
  dropHover: { backgroundColor: 'rgba(255,219,204,0.4)', borderColor: W.primaryContainer },
  logoDrop: { flexDirection: 'row', alignItems: 'center', gap: 20, padding: 20 },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: W.lowest,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: shadowSm,
  },
  chooseFile: {
    color: W.primaryContainer,
    backgroundColor: W.lowest,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: R.pill,
    overflow: 'hidden',
    boxShadow: shadowSm,
  },
  chooseFileHover: { backgroundColor: W.primaryContainer, color: W.white },
  coverDrop: { minHeight: 156, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 8 },
  coverCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: W.lowest,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: shadowSm,
  },
  grid: { flexDirection: 'row', gap: 16 },
  slot: { aspectRatio: 1, alignItems: 'center', justifyContent: 'center', gap: 6 },
});
