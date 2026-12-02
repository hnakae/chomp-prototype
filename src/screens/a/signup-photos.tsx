// 6. Business Signup · Step 2 of 4
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { FieldLabel } from '@/components/form';
import { SignupHeader } from '@/components/signup-header';
import { Colors, Radius } from '@/constants/theme';

export default function BusinessPhotosStep() {
  const insets = useSafeAreaInsets();
  const next = () => router.push('/business/signup/hours');

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <SignupHeader
          step={2}
          title="Add your photos"
          subtitle="Great photos = more followers. Add your logo & food photos."
        />
        <View style={styles.body}>
          <View style={styles.sections}>
            <View>
              <FieldLabel>Business Logo / Profile Picture</FieldLabel>
              <UploadBox icon="📸" title="Upload Logo or Photo" hint="Tap to choose from your library" />
            </View>

            <View>
              <FieldLabel>Cover / Banner Photo</FieldLabel>
              <UploadBox
                icon="🖼️"
                title="Upload Cover Photo"
                hint="This appears at the top of your profile"
              />
            </View>

            <View>
              <FieldLabel>Food Photos (Optional)</FieldLabel>
              <View style={styles.grid}>
                {[1, 2, 3].map((n) => (
                  <Pressable
                    key={n}
                    accessibilityRole="button"
                    accessibilityLabel={`Add food photo ${n}`}
                    style={({ pressed }) => [styles.dashed, styles.square, pressed && styles.pressed]}>
                    <Text style={styles.plus}>+</Text>
                  </Pressable>
                ))}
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

function UploadBox({ icon, title, hint }: { icon: string; title: string; hint: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [styles.dashed, styles.upload, pressed && styles.pressed]}>
      <Text style={styles.uploadIcon}>{icon}</Text>
      <Text style={styles.uploadTitle}>{title}</Text>
      <Text style={styles.uploadHint}>{hint}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.white },
  scrollContent: { flexGrow: 1 },
  body: { flex: 1, padding: 20, justifyContent: 'space-between' },
  sections: { gap: 20 },
  dashed: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.dashed,
    borderRadius: Radius.md,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { backgroundColor: Colors.divider },
  upload: { paddingVertical: 26, paddingHorizontal: 16 },
  uploadIcon: { fontSize: 28, marginBottom: 8 },
  uploadTitle: { fontSize: 14, fontWeight: '600', color: Colors.textBody },
  uploadHint: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  grid: { flexDirection: 'row', gap: 12 },
  square: { flex: 1, aspectRatio: 1 },
  plus: { fontSize: 26, fontWeight: '300', color: '#374151' },
  actions: { paddingTop: 24, gap: 6 },
  nextText: { fontSize: 14, fontWeight: '600' },
});
