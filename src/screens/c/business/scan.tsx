// Scan a Pass — Design C business tab. The camera reads the diner's Chomp QR code (it also
// works off a screen share on a monitor); typing the code or tapping a waiting pass are the
// backups. All three open the same "What did they buy?" screen.
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { useFocusEffect, useIsFocused } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { showToast } from '@/components/toast';
import { useDbQuery } from '@/db/client';
import { businessDashboard, findPass } from '@/db/queries';
import { B, T } from '@/screens/b/theme';
import { Card, SectionLabel, TabHeader } from '@/screens/b/ui';

import { AvocadoLogo, goBusinessHome } from '../parts';
import { LivePill, openVerify, OwnerOnly, WaitingPasses } from './parts';

export default function BusinessScanC() {
  return <OwnerOnly>{(owner) => <Scan restaurantId={owner.restaurant_id} />}</OwnerOnly>;
}

function Scan({ restaurantId }: { restaurantId: string }) {
  const insets = useSafeAreaInsets();
  const { data } = useDbQuery(`dashboard:${restaurantId}`, () => businessDashboard(restaurantId));
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [looking, setLooking] = useState(false);

  const open = async (scanned: string, source: 'camera' | 'code') => {
    const pass = await findPass(scanned);
    if (!pass) {
      if (source === 'code') setCodeError('No pass matches that code. Check it against the code under the diner’s QR.');
      else showToast('That QR code isn’t a Chomp pass', '🤔');
      return false;
    }
    setCode('');
    setCodeError(null);
    openVerify(pass.id);
    return true;
  };

  const submitCode = async () => {
    if (!code.trim() || looking) return;
    setLooking(true);
    try {
      await open(code, 'code');
    } catch (e) {
      setCodeError(e instanceof Error ? e.message : 'Could not look up that code.');
    } finally {
      setLooking(false);
    }
  };

  return (
    <KeyboardAvoidingView style={[styles.screen, { paddingTop: insets.top }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <TabHeader title="Scan a Pass" logo={<AvocadoLogo />} onLogoPress={goBusinessHome} logoLabel="Go to Dashboard" right={<LivePill />} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 24 }}>
        <Scanner onScan={(data) => open(data, 'camera')} />

        <View>
          <SectionLabel>Enter code instead</SectionLabel>
          <Card style={styles.codeCard}>
            <View style={styles.codeRow}>
              <TextInput
                value={code}
                onChangeText={(v) => {
                  setCode(v);
                  setCodeError(null);
                }}
                onSubmitEditing={submitCode}
                placeholder="CH-1A2B-3C4D"
                placeholderTextColor={B.outline}
                autoCapitalize="characters"
                autoCorrect={false}
                returnKeyType="search"
                accessibilityLabel="Pass code"
                style={[T.headline, styles.codeInput]}
              />
              <Pressable
                accessibilityRole="button"
                disabled={!code.trim() || looking}
                onPress={submitCode}
                style={({ pressed }) => [styles.findBtn, (!code.trim() || looking) && { opacity: 0.5 }, pressed && { opacity: 0.85 }]}>
                <Text style={[T.subheadline, { color: B.white, fontWeight: '700' }]}>{looking ? 'Finding…' : 'Find pass'}</Text>
              </Pressable>
            </View>
            <Text style={[T.caption1, { color: codeError ? B.error : B.onSurfaceVariant }]}>
              {codeError ?? 'The code is printed under the QR on the diner’s pass.'}
            </Text>
          </Card>
        </View>

        <View>
          <SectionLabel>Or pick a waiting pass</SectionLabel>
          <WaitingPasses passes={data?.waiting ?? []} empty="No passes waiting for your restaurant right now." />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** Live camera preview that reports each QR code once (until the tab is shown again). */
function Scanner({ onScan }: { onScan: (data: string) => Promise<boolean> }) {
  const [permission, requestPermission] = useCameraPermissions();
  const focused = useIsFocused();
  const busy = useRef(false);
  const lastMiss = useRef<{ data: string; at: number } | null>(null);

  // Coming back from the verify screen: ready to scan the next pass.
  useFocusEffect(
    useCallback(() => {
      busy.current = false;
    }, []),
  );

  const handle = async ({ data }: BarcodeScanningResult) => {
    if (busy.current) return;
    // Don't re-toast the same unknown code every frame.
    if (lastMiss.current && lastMiss.current.data === data && Date.now() - lastMiss.current.at < 3000) return;
    busy.current = true;
    let opened = false;
    try {
      opened = await onScan(data);
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Could not read that pass');
    }
    if (!opened) {
      lastMiss.current = { data, at: Date.now() };
      busy.current = false;
    }
  };

  if (!permission) return <View style={[styles.camera, styles.cameraPlaceholder]} />;

  if (!permission.granted) {
    return (
      <Card style={styles.permission}>
        <View style={styles.permissionIcon}>
          <Icon name="photo_camera" size={28} color={B.primaryContainer} />
        </View>
        <Text style={[T.headline, { color: B.onSurface, textAlign: 'center' }]}>Scan diners’ QR passes</Text>
        <Text style={[T.footnote, { color: B.onSurfaceVariant, textAlign: 'center' }]}>
          Chomp uses the camera only to read pass codes at the register.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => (permission.canAskAgain ? requestPermission() : Linking.openSettings())}
          style={({ pressed }) => [styles.allowBtn, pressed && { opacity: 0.85 }]}>
          <Text style={[T.headline, { color: B.white }]}>{permission.canAskAgain ? 'Allow camera' : 'Open Settings'}</Text>
        </Pressable>
        <Text style={[T.caption1, { color: B.outline, textAlign: 'center' }]}>No camera? Enter the code or pick a waiting pass below.</Text>
      </Card>
    );
  }

  return (
    <View>
      <View style={styles.camera}>
        {/* Only one camera preview can run at a time, so it's unmounted while another tab is showing. */}
        {focused && (
          <CameraView style={StyleSheet.absoluteFill} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={handle} />
        )}
        <View style={styles.frame}>
          <View style={[styles.corner, styles.tl]} />
          <View style={[styles.corner, styles.tr]} />
          <View style={[styles.corner, styles.bl]} />
          <View style={[styles.corner, styles.br]} />
        </View>
      </View>
      <Text style={[T.footnote, styles.hint]}>Point at the diner’s Chomp QR code. It works off a screen share too.</Text>
    </View>
  );
}

const CORNER = 28;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.grouped },
  camera: { height: 300, borderRadius: 20, overflow: 'hidden', backgroundColor: '#111', alignItems: 'center', justifyContent: 'center' },
  cameraPlaceholder: { backgroundColor: B.container },
  frame: { width: 200, height: 200, pointerEvents: 'none' },
  corner: { position: 'absolute', width: CORNER, height: CORNER, borderColor: B.white },
  tl: { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 10 },
  tr: { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: 10 },
  bl: { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: 10 },
  br: { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: 10 },
  hint: { color: B.onSurfaceVariant, textAlign: 'center', marginTop: 10 },
  permission: { padding: 20, gap: 10, alignItems: 'center', borderRadius: 20 },
  permissionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: B.citrusFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  allowBtn: {
    alignSelf: 'stretch',
    height: 48,
    borderRadius: 12,
    backgroundColor: B.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  codeCard: { padding: 12, gap: 8, borderRadius: 16 },
  codeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  codeInput: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: B.container,
    paddingHorizontal: 14,
    color: B.onSurface,
    letterSpacing: 1.5,
  },
  findBtn: { height: 46, paddingHorizontal: 16, borderRadius: 12, backgroundColor: B.secondary, alignItems: 'center', justifyContent: 'center' },
});
