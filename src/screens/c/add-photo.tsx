// Add Photo — Design C: the step right after a new diner confirms their email (the account exists
// and is signed in by then, so the photo uploads straight away). It's optional: "Skip for now"
// goes to the feed too, and the photo can be changed later from Profile.
import { Image } from 'expo-image';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { changeProfilePhoto, useAuth } from '@/auth/session';
import { Icon } from '@/components/icon';
import { showToast } from '@/components/toast';
import { Colors } from '@/constants/theme';
import { avatarUrl } from '@/lib/avatar';

import { AuthButton, AuthLink, AuthShell } from './auth-parts';
import { landOn } from './verify-email';

export default function AddPhotoC() {
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const photo = avatarUrl(user?.avatar);
  const firstName = user?.name.trim().split(' ')[0];

  const choose = async () => {
    if (busy) return;
    setBusy(true);
    try {
      // Picks, uploads and saves; the screen updates from the account once it's saved.
      await changeProfilePhoto();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Could not save the photo. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const finish = () => {
    showToast(firstName ? `Welcome to Chomp, ${firstName}!` : 'Welcome to Chomp!', '🥑');
    landOn('/home');
  };

  return (
    <AuthShell
      tone="diner"
      icon="📸"
      hideBack
      header={<PhotoCircle uri={photo} busy={busy} onPress={choose} />}
      title={photo ? 'Looking good!' : 'Add a profile photo'}
      subtitle={
        photo
          ? 'You can change it anytime from your Profile.'
          : 'Pick one from your photo library. You can change it anytime from your Profile.'
      }>
      <AuthButton
        tone="diner"
        label={photo ? 'Continue' : 'Choose a Photo'}
        busyLabel="Saving your photo…"
        busy={busy}
        onPress={photo ? finish : choose}
      />
      {photo ? (
        <AuthLink tone="diner" label="Choose a different photo" disabled={busy} onPress={choose} />
      ) : (
        <AuthLink tone="diner" label="Skip for now" disabled={busy} onPress={finish} />
      )}
    </AuthShell>
  );
}

/** The photo, or a camera placeholder; tapping it picks a photo too. */
function PhotoCircle({ uri, busy, onPress }: { uri: string | null; busy: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={uri ? 'Change profile photo' : 'Choose a profile photo'}
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [styles.ring, pressed && { opacity: 0.8 }]}>
      {uri ? (
        <Image source={uri} style={styles.photo} contentFit="cover" transition={150} accessible={false} />
      ) : (
        <View style={[styles.photo, styles.empty]}>
          <Icon name="photo_camera" size={40} color={Colors.white} />
        </View>
      )}
      {busy ? (
        <View style={styles.busy}>
          <ActivityIndicator color={Colors.white} />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ring: {
    width: 136,
    height: 136,
    borderRadius: 68,
    padding: 4,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.9)',
    marginBottom: 16,
  },
  photo: { flex: 1, borderRadius: 62 },
  empty: { backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  busy: {
    position: 'absolute',
    top: 4,
    left: 4,
    right: 4,
    bottom: 4,
    borderRadius: 62,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
