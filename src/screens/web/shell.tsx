import { router, usePathname } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type ViewStyle } from 'react-native';

import { Icon } from '@/components/icon';

import { R, T, W, useBreakpoints } from './theme';

const NAV = [
  { label: 'Home Feed', href: '/home' as const },
  { label: 'Profile', href: '/profile' as const },
];

/** App-page frame from the web designs: sticky top nav, centered max-width content, footer. */
export function WebPage({ children }: { children: ReactNode }) {
  const { md, lg } = useBreakpoints();
  const pathname = usePathname();

  return (
    <View style={styles.page}>
      <View style={styles.header}>
        <View style={[styles.headerInner, { paddingHorizontal: lg ? 48 : 24 }]}>
          <Pressable accessibilityRole="link" onPress={() => router.navigate('/home')} style={styles.brand}>
            <View style={styles.logo}>
              <Text style={{ fontSize: 17 }}>🥑</Text>
            </View>
            <Text style={[T.headlineMd, { color: W.onSurface }]}>Chomp</Text>
          </Pressable>

          {md && (
            <View style={styles.search}>
              <Icon name="search" size={20} color={W.onSurfaceVariant} />
              <TextInput
                style={[T.bodyMd, styles.searchInput]}
                placeholder="Search dishes, restaurants, or cravings..."
                placeholderTextColor={W.onSurfaceVariant}
              />
            </View>
          )}

          <View style={styles.headerRight}>
            {lg &&
              NAV.map((item) => {
                const active = pathname === item.href;
                return (
                  <Pressable
                    key={item.href}
                    accessibilityRole="link"
                    onPress={() => router.navigate(item.href)}
                    style={[styles.navItem, active && styles.navItemActive]}>
                    <Text style={[T.labelLg, { color: active ? W.onPrimaryContainer : W.onSurfaceVariant }]}>
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            <Pressable accessibilityRole="link" onPress={() => router.navigate('/business/sign-in')} style={styles.portal}>
              <Text style={[T.labelMd, { color: W.onSurface }]}>Business Portal</Text>
            </Pressable>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel="Profile"
              onPress={() => router.navigate('/profile')}
              style={styles.avatar}>
              <Icon name="person" size={18} color={W.white} />
            </Pressable>
          </View>
        </View>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}>
        <View style={[styles.content, { paddingHorizontal: lg ? 48 : 24 }]}>{children}</View>
        <View style={styles.footer}>
          <View style={[styles.footerInner, { paddingHorizontal: lg ? 48 : 24, flexDirection: md ? 'row' : 'column' }]}>
            <View style={styles.footerBrand}>
              <Text>🥑</Text>
              <Text style={[T.labelMd, { color: W.onSurface }]}>Chomp</Text>
              <Text style={[T.bodySm, { color: W.onSurfaceVariant }]}>© 2025 Chomp Local Food Discovery.</Text>
            </View>
            <View style={styles.footerLinks}>
              <FooterLink label="For Restaurants" onPress={() => router.navigate('/business/sign-in')} />
              <FooterLink label="Sign In" onPress={() => router.navigate('/sign-in')} />
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function FooterLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress}>
      <Text style={[T.bodySm, { color: W.onSurfaceVariant }]}>{label}</Text>
    </Pressable>
  );
}

/** Full-bleed orange backdrop used by the auth pages, with soft glow circles. */
export function OrangeStage({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: W.primaryContainer }} contentContainerStyle={[styles.stage, style]}>
      <View style={[styles.glow, { top: -128, left: -128, width: 384, height: 384, backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 70%)' }]} />
      <View style={[styles.glow, { bottom: -160, right: -96, width: 520, height: 520, backgroundImage: 'radial-gradient(circle, rgba(160,65,0,0.35) 0%, rgba(160,65,0,0) 70%)' }]} />
      {children}
    </ScrollView>
  );
}

/** Light page with a centered card, used by the business signup steps. */
export function CardStage({ children }: { children: ReactNode }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: W.surface }} contentContainerStyle={styles.cardStage}>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: W.surface },
  header: {
    backgroundColor: 'rgba(247,249,255,0.92)',
    boxShadow: '0 1px 8px rgba(0,0,0,0.04)',
    zIndex: 10,
  },
  headerInner: {
    height: 64,
    width: '100%',
    maxWidth: 1280,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: W.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  search: {
    flex: 1,
    maxWidth: 448,
    height: 44,
    borderRadius: R.pill,
    backgroundColor: W.low,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 8,
  },
  searchInput: { flex: 1, color: W.onSurface, height: '100%', outlineStyle: 'none' } as object,
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  navItem: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: R.pill },
  navItemActive: { backgroundColor: W.primaryContainer },
  portal: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: R.pill, backgroundColor: W.low, marginLeft: 4 },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: W.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { width: '100%', maxWidth: 1280, alignSelf: 'center', paddingVertical: 24, flexGrow: 1 },
  footer: { backgroundColor: W.low, paddingVertical: 24 },
  footerInner: {
    width: '100%',
    maxWidth: 1280,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  footerBrand: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  footerLinks: { flexDirection: 'row', gap: 16 },
  stage: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 64,
    overflow: 'hidden',
  },
  glow: { position: 'absolute', borderRadius: 999 },
  cardStage: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 40, paddingHorizontal: 16 },
});

