// 6. Business Signup · Step 2 of 4 — Design B
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { bImages } from '@/data/mock-b';

import { B, T } from './theme';
import { Card, NavBar, PrimaryButton, SectionLabel, StepProgress, TextButton } from './ui';

export default function SignupPhotosB() {
  const insets = useSafeAreaInsets();
  const [hasSample, setHasSample] = useState(true);
  const next = () => router.push('/business/signup/hours');

  return (
    <View style={styles.screen}>
      <View style={{ paddingTop: insets.top }}>
        <NavBar title="Business Signup" />
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        <View style={styles.pad}>
          <StepProgress step={2} trailing={<Text style={[T.caption2, { color: B.onSurfaceVariant }]}>Profile Media</Text>} />
        </View>

        <View style={[styles.pad, { marginBottom: 16 }]}>
          <View style={styles.kicker}>
            <Icon name="panorama" size={14} color={B.primaryContainer} />
            <Text style={[T.caption2, { color: B.primaryContainer, fontWeight: '700' }]}>Visual Showcase</Text>
          </View>
          <Text style={[T.title1, { color: B.onSurface }]}>Add your photos</Text>
          <Text style={[T.subheadline, { color: B.onSurfaceVariant, marginTop: 4 }]}>
            Great photos equal more followers. Add your logo and signature food shots to stand out.
          </Text>
        </View>

        <View style={[styles.pad, { gap: 24 }]}>
          <View>
            <SectionLabel right={<Text style={[T.caption2, { color: B.primary }]}>1:1 Recommended</Text>}>
              Business Logo / Profile Picture
            </SectionLabel>
            <Pressable accessibilityRole="button" accessibilityLabel="Upload logo">
              <Card style={styles.logoDrop}>
                <View style={styles.logoCircle}>
                  <Icon name="add_a_photo" size={30} color={B.primaryContainer} />
                </View>
                <Text style={[T.headline, { color: B.onSurface }]}>Upload Logo or Photo</Text>
                <Text style={[T.footnote, { color: B.onSurfaceVariant }]}>Tap to choose from photo library</Text>
                <View style={styles.formats}>
                  <Icon name="verified" size={14} color={B.accent} />
                  <Text style={[T.caption2, { color: B.accent, fontWeight: '500' }]}>PNG, JPG, or WEBP up to 5MB</Text>
                </View>
              </Card>
            </Pressable>
          </View>

          <View>
            <SectionLabel right={<Text style={[T.caption2, { color: B.primary }]}>16:9 Landscape</Text>}>
              Cover / Banner Photo
            </SectionLabel>
            <Pressable accessibilityRole="button" accessibilityLabel="Upload cover photo">
              <Card style={styles.coverDrop}>
                <View style={styles.coverIcon}>
                  <Icon name="panorama" size={28} color={B.onSurfaceVariant} />
                </View>
                <Text style={[T.headline, { color: B.onSurface }]}>Upload Cover Photo</Text>
                <Text style={[T.footnote, styles.centerText]}>This appears at the very top of your public profile page</Text>
                <Text style={[T.caption2, styles.sizeHint]}>Recommended 1200 × 675 px</Text>
              </Card>
            </Pressable>
          </View>

          <View>
            <SectionLabel
              right={
                <Text style={[T.caption2, { color: B.onSurfaceVariant }]}>{hasSample ? 1 : 0} of 3 Added</Text>
              }>
              Food Photos (Optional)
            </SectionLabel>
            <View style={styles.grid}>
              {hasSample ? (
                <View style={[styles.slot, { overflow: 'hidden', padding: 6, justifyContent: 'space-between' }]}>
                  <Image source={bImages.signupDish} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} />
                  <View style={styles.slotScrim} />
                  <Pressable
                    accessibilityLabel="Remove photo"
                    onPress={() => setHasSample(false)}
                    style={styles.removeDot}>
                    <Icon name="close" size={12} color={B.surface} />
                  </Pressable>
                  <Text style={[T.caption2, { color: B.white, fontWeight: '700' }]}>Signature</Text>
                </View>
              ) : (
                <AddSlot highlight />
              )}
              <AddSlot highlight={hasSample} />
              <AddSlot />
            </View>
            <View style={styles.tip}>
              <Icon name="lightbulb" size={18} color={B.primaryContainer} />
              <Text style={[T.footnote, { color: B.onSurfaceVariant, flex: 1 }]}>
                Menus highlighting 3+ high-quality dish photos see up to a{' '}
                <Text style={{ color: B.onSurface, fontWeight: '600' }}>42% surge</Text> in table bookmarks.
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.pad, styles.actions]}>
          <PrimaryButton label="Next: Set Your Hours" onPress={next} />
          <TextButton label="Skip for now" onPress={next} />
        </View>
      </ScrollView>
    </View>
  );
}

function AddSlot({ highlight }: { highlight?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Add dish photo" style={styles.slot}>
      <View style={[styles.addCircle, { backgroundColor: highlight ? B.citrusFill : B.container }]}>
        <Icon name="add" size={20} color={highlight ? B.primaryContainer : B.onSurfaceVariant} />
      </View>
      <Text style={[T.caption1, { color: B.onSurface, fontWeight: '600' }]}>Add Dish</Text>
      <Text style={[T.caption2, { color: B.onSurfaceVariant, fontSize: 10 }]}>Photo</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.grouped },
  pad: { paddingHorizontal: 16, paddingTop: 8 },
  kicker: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: B.citrusFill,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    marginBottom: 6,
    marginTop: 8,
  },
  logoDrop: { padding: 16, alignItems: 'center', gap: 2 },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: B.citrusFill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  formats: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  coverDrop: { paddingVertical: 32, paddingHorizontal: 16, alignItems: 'center', gap: 2 },
  coverIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: B.container,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  centerText: { color: B.onSurfaceVariant, textAlign: 'center', maxWidth: 240 },
  sizeHint: {
    color: B.onSurfaceVariant,
    backgroundColor: B.low,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 12,
  },
  grid: { flexDirection: 'row', gap: 8 },
  slot: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 12,
    backgroundColor: B.lowest,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
  },
  slotScrim: {
    ...StyleSheet.absoluteFill,
    backgroundImage: 'linear-gradient(0deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 60%)',
  },
  removeDot: {
    alignSelf: 'flex-end',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(47,48,52,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  tip: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 8,
    backgroundColor: B.low,
    borderRadius: 12,
    padding: 8,
  },
  actions: { paddingTop: 24, gap: 8, alignItems: 'stretch' },
});
