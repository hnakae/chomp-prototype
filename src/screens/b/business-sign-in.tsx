// 4. Business Sign In — Design B
import { router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';

import { B, T } from './theme';
import { goBack } from './ui';

export default function BusinessSignInB() {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const signIn = () => router.replace('/business/profile');

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.topRow}>
          <Pressable accessibilityRole="button" onPress={() => goBack()} hitSlop={8} style={styles.back}>
            <Icon name="arrow_back_ios_new" size={18} color={B.outline} />
            <Text style={[T.subheadline, { color: B.outline }]}>Back</Text>
          </Pressable>
          <View style={styles.bizPill}>
            <View style={styles.bizDot} />
            <Text style={[T.caption2, styles.bizPillText]}>CHOMP FOR BUSINESS</Text>
          </View>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroGlow} />
          <View style={styles.heroOuter}>
            <View style={styles.heroInner}>
              <Icon name="storefront" size={36} color={B.primaryContainer} />
            </View>
          </View>
          <View style={styles.spark}>
            <Icon name="local_fire_department" size={14} color={B.white} />
          </View>
        </View>

        <Text style={[T.title1, styles.center, { color: B.onSurface }]}>Business Login</Text>
        <Text style={[T.subheadline, styles.center, { color: B.onSurfaceVariant, marginTop: 4 }]}>
          Manage your Chomp business profile
        </Text>

        <View style={styles.panel}>
          <View style={{ gap: 6 }}>
            <View style={styles.labelRow}>
              <Text style={[T.caption1, styles.label]}>WORK EMAIL</Text>
              <Text style={[T.caption1, { color: 'rgba(143,112,101,0.7)', fontSize: 11 }]}>Primary owner account</Text>
            </View>
            <View style={styles.field}>
              <Icon name="mail" size={20} color={B.outline} />
              <TextInput
                style={[T.body, styles.input]}
                placeholder="owner@restaurant.com"
                placeholderTextColor="rgba(143,112,101,0.8)"
                autoComplete="email"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>
          </View>

          <View style={{ gap: 6, marginTop: 4 }}>
            <View style={styles.labelRow}>
              <Text style={[T.caption1, styles.label]}>PASSWORD</Text>
              <Pressable accessibilityRole="button">
                <Text style={[T.footnote, { color: B.primaryContainer }]}>Forgot?</Text>
              </Pressable>
            </View>
            <View style={styles.field}>
              <Icon name="lock" size={20} color={B.outline} />
              <TextInput
                style={[T.body, styles.input]}
                placeholder="••••••••••••"
                placeholderTextColor="rgba(143,112,101,0.8)"
                autoComplete="current-password"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                onSubmitEditing={signIn}
              />
              <Pressable
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                onPress={() => setShowPassword((s) => !s)}
                hitSlop={8}>
                <Icon name={showPassword ? 'visibility_off' : 'visibility'} size={20} color={B.outline} />
              </Pressable>
            </View>
          </View>

          <View style={styles.secure}>
            <Icon name="verified_user" size={15} color={B.secondaryFixed} />
            <Text style={[T.caption2, { color: B.outline }]}>256-bit encrypted merchant portal</Text>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={signIn}
            style={({ pressed }) => [styles.submit, pressed && { transform: [{ scale: 0.98 }] }]}>
            <Text style={[T.headline, { color: B.white }]}>Sign In to Dashboard</Text>
            <Icon name="arrow_forward" size={18} color={B.white} />
          </Pressable>
          <Pressable accessibilityRole="button" onPress={signIn} style={styles.faceId}>
            <Icon name="face" size={20} color={B.primaryContainer} />
            <Text style={[T.subheadline, { color: B.white }]}>Use Face ID</Text>
          </Pressable>
        </View>

        <View style={styles.props}>
          <ValueProp
            icon="insights"
            color={B.primaryContainer}
            title="Live Insights"
            body="Track peak hours, viral dishes, and real-time community chatter."
          />
          <ValueProp
            icon="verified"
            color={B.secondaryFixed}
            title="Official Badge"
            body="Claim your kitchen menu and respond directly to local foodies."
          />
        </View>

        <Pressable
          accessibilityRole="link"
          onPress={() => router.push('/business/signup/details')}
          style={styles.create}>
          <Text style={[T.subheadline, { color: B.outline }]}>
            New business? <Text style={{ color: B.primaryContainer, fontWeight: '600' }}>Create a free page →</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function ValueProp({ icon, color, title, body }: { icon: IconName; color: string; title: string; body: string }) {
  return (
    <View style={styles.prop}>
      <View style={styles.propTitle}>
        <Icon name={icon} size={18} color={color} />
        <Text style={[T.caption1, { color: B.white, fontWeight: '700' }]}>{title}</Text>
      </View>
      <Text style={[T.footnote, { color: B.outline, lineHeight: 16 }]}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.surface },
  content: { paddingHorizontal: 16, width: '100%', maxWidth: 480, alignSelf: 'center' },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  bizPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(28,28,30,0.9)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  bizDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: B.primaryContainer },
  bizPillText: { color: B.primaryContainer, fontWeight: '700', letterSpacing: 0.8 },
  hero: { alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginTop: 20, marginBottom: 24 },
  heroGlow: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundImage: 'radial-gradient(circle, rgba(255,96,0,0.25) 0%, rgba(255,96,0,0) 70%)',
  },
  heroOuter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    padding: 4,
    backgroundColor: B.dark1,
    boxShadow: '0 10px 20px rgba(0,0,0,0.2)',
  },
  heroInner: { flex: 1, borderRadius: 40, backgroundColor: B.dark2, alignItems: 'center', justifyContent: 'center' },
  spark: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: B.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { textAlign: 'center' },
  panel: { marginTop: 24, backgroundColor: B.dark1, borderRadius: 12, padding: 12, gap: 12 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4 },
  label: { color: B.outline },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 48,
    borderRadius: 8,
    backgroundColor: B.dark2,
    paddingHorizontal: 12,
  },
  input: { flex: 1, color: B.white, height: '100%' },
  secure: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 4, marginTop: 4 },
  submit: {
    height: 48,
    borderRadius: 8,
    backgroundColor: B.primaryContainer,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  faceId: {
    height: 40,
    borderRadius: 8,
    backgroundColor: B.dark2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  props: { flexDirection: 'row', gap: 8, marginTop: 24 },
  prop: { flex: 1, backgroundColor: 'rgba(28,28,30,0.85)', borderRadius: 8, padding: 12, gap: 4 },
  propTitle: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  create: { alignItems: 'center', marginTop: 32, marginBottom: 8 },
});
