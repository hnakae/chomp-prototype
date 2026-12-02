// 4. Business Sign In — Web
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Icon } from '@/components/icon';

import { R, T, W, shadowXl } from './theme';

export default function BusinessSignInWeb() {
  const [show, setShow] = useState(false);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: W.surface }} contentContainerStyle={styles.stage}>
      <View style={[styles.glow, { top: -40, left: -48, backgroundImage: 'radial-gradient(circle, rgba(255,107,0,0.22) 0%, rgba(255,107,0,0) 70%)' }]} />
      <View style={[styles.glow, { bottom: -40, right: -48, backgroundImage: 'radial-gradient(circle, rgba(149,138,255,0.18) 0%, rgba(149,138,255,0) 70%)' }]} />

      <View style={styles.card}>
        <View style={styles.topRow}>
          <Pressable
            accessibilityRole="link"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            style={styles.back}>
            <Icon name="arrow_back" size={18} color="rgba(238,241,246,0.7)" />
            <Text style={[T.labelMd, { color: 'rgba(238,241,246,0.7)' }]}>Back</Text>
          </Pressable>
          <Text style={[T.labelSm, styles.kicker]}>CHOMP FOR BUSINESS</Text>
        </View>

        <View style={styles.header}>
          <View style={styles.storeIcon}>
            <Icon name="storefront" size={32} color={W.primaryContainer} />
          </View>
          <Text style={[T.headlineLg, { color: W.inverseOnSurface, marginBottom: 8 }]}>Business Login</Text>
          <Text style={[T.bodyMd, { color: 'rgba(238,241,246,0.7)' }]}>Manage your Chomp business profile</Text>
        </View>

        <View style={{ gap: 20 }}>
          <View style={{ gap: 8 }}>
            <Text style={[T.labelMd, styles.label]}>Business email</Text>
            <View style={styles.field}>
              <Icon name="mail" size={20} color="rgba(238,241,246,0.5)" />
              <TextInput
                style={[T.bodyMd, styles.input]}
                placeholder="owner@restaurant.com"
                placeholderTextColor="rgba(238,241,246,0.4)"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>
          <View style={{ gap: 8 }}>
            <View style={styles.labelRow}>
              <Text style={[T.labelMd, styles.label]}>Password</Text>
              <Pressable accessibilityRole="link">
                <Text style={[T.labelSm, { color: W.primaryFixedDim }]}>Forgot?</Text>
              </Pressable>
            </View>
            <View style={styles.field}>
              <Icon name="lock" size={20} color="rgba(238,241,246,0.5)" />
              <TextInput
                style={[T.bodyMd, styles.input]}
                placeholder="Enter your password"
                placeholderTextColor="rgba(238,241,246,0.4)"
                secureTextEntry={!show}
                onSubmitEditing={() => router.replace('/business/profile')}
              />
              <Pressable accessibilityLabel="Toggle password visibility" onPress={() => setShow((s) => !s)}>
                <Icon name={show ? 'visibility_off' : 'visibility'} size={20} color="rgba(238,241,246,0.5)" />
              </Pressable>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace('/business/profile')}
            style={({ hovered }) => [styles.submit, hovered && { transform: [{ scale: 1.01 }] }]}>
            <Text style={[T.labelLg, { color: W.white }]}>Sign In to Dashboard</Text>
            <Icon name="arrow_forward" size={20} color={W.white} />
          </Pressable>
        </View>

        <Pressable accessibilityRole="link" onPress={() => router.push('/business/signup/details')} style={styles.footer}>
          <Text style={[T.labelMd, { color: 'rgba(238,241,246,0.8)' }]}>New business? Create a free page →</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  stage: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 48, paddingHorizontal: 16 },
  glow: { position: 'absolute', width: 224, height: 224, borderRadius: 112 },
  card: {
    width: '100%',
    maxWidth: 448,
    borderRadius: R.lg,
    backgroundColor: W.onSurface,
    padding: 40,
    paddingBottom: 0,
    overflow: 'hidden',
    boxShadow: shadowXl,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  kicker: { color: W.primaryFixedDim, letterSpacing: 1.6 },
  header: { alignItems: 'center', marginBottom: 32 },
  storeIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,107,0,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  label: { color: 'rgba(238,241,246,0.9)' },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  field: {
    height: 48,
    borderRadius: R.pill,
    backgroundColor: W.inverseSurface,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 12,
  },
  input: { flex: 1, color: W.inverseOnSurface, height: '100%', outlineStyle: 'none' } as object,
  submit: {
    height: 48,
    borderRadius: R.pill,
    backgroundColor: W.primaryContainer,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  footer: {
    marginTop: 32,
    marginHorizontal: -40,
    paddingVertical: 20,
    alignItems: 'center',
    backgroundColor: 'rgba(45,49,53,0.4)',
  },
});
