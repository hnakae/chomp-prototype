// Business Signup · Step 2 of 4 — Design C: the Design A step, with a pick-a-cover grid of
// stock photos (no camera roll in the demo) and the cuisine emoji as the logo.
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { FieldLabel } from '@/components/form';
import { SignupHeader } from '@/components/signup-header';
import { Colors, Radius } from '@/constants/theme';
import { COVER_PHOTOS } from '@/db/seed';

import { defaultCover, updateDraft, useDraft } from './signup-draft';

export default function BusinessPhotosStepC() {
  const insets = useSafeAreaInsets();
  const d = useDraft();
  const cover = d.image ?? defaultCover(d.cuisine);
  const next = () => {
    if (!d.image) updateDraft({ image: cover });
    router.push('/business/signup/hours');
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <SignupHeader step={2} title="Add your photos" subtitle="Great photos = more followers. Pick a cover for your page." />
        <View style={styles.body}>
          <View style={styles.sections}>
            <View>
              <FieldLabel>Business Logo / Profile Picture</FieldLabel>
              <View style={styles.logoRow}>
                <View style={styles.logo}>
                  <Text style={styles.logoEmoji}>{d.emoji}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.logoTitle}>{d.name.trim() || 'Your business'}</Text>
                  <Text style={styles.logoHint}>Your cuisine emoji is your logo for now. You can upload one later.</Text>
                </View>
              </View>
            </View>

            <View>
              <FieldLabel>Cover / Banner Photo</FieldLabel>
              <View style={styles.preview}>
                <Image source={cover} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} accessible={false} />
                <Text style={styles.previewTag}>Appears at the top of your page</Text>
              </View>
              <View style={styles.grid}>
                {COVER_PHOTOS.map((p) => {
                  const active = p.uri === cover;
                  return (
                    <Pressable
                      key={p.uri}
                      accessibilityRole="radio"
                      accessibilityLabel={`${p.label} cover photo`}
                      accessibilityState={{ selected: active }}
                      onPress={() => updateDraft({ image: p.uri })}
                      style={[styles.tile, active && styles.tileActive]}>
                      <Image source={p.uri} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} />
                      {active && (
                        <View style={styles.tick}>
                          <Text style={styles.tickText}>✓</Text>
                        </View>
                      )}
                      <Text style={styles.tileLabel}>{p.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>

          <View style={[styles.actions, { paddingBottom: insets.bottom + 8 }]}>
            <Button label="Next: Set Your Hours →" textStyle={styles.nextText} onPress={next} />
            <Button label="Skip for now" variant="text" onPress={next} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.white },
  scrollContent: { flexGrow: 1 },
  body: { flex: 1, padding: 20, justifyContent: 'space-between' },
  sections: { gap: 20 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#FFF0E5',
    borderWidth: 2,
    borderColor: Colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoEmoji: { fontSize: 32 },
  logoTitle: { fontSize: 15, fontWeight: '700', color: Colors.textBody },
  logoHint: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  preview: {
    height: 140,
    borderRadius: Radius.md,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceMuted,
    justifyContent: 'flex-end',
    padding: 8,
  },
  previewTag: {
    alignSelf: 'flex-start',
    color: Colors.white,
    backgroundColor: 'rgba(0,0,0,0.55)',
    fontSize: 11,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  tile: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: Radius.md,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
    justifyContent: 'flex-end',
    backgroundColor: Colors.surfaceMuted,
  },
  tileActive: { borderColor: Colors.orange },
  tileLabel: {
    color: Colors.white,
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 6,
    paddingVertical: 4,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  tick: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tickText: { color: Colors.white, fontSize: 12, fontWeight: '800' },
  actions: { paddingTop: 24, gap: 6 },
  nextText: { fontSize: 14, fontWeight: '600' },
});
