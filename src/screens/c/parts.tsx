// Shared building blocks for Design C (Design B visuals + Design A brand).
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { refreshAccount, useAuth } from '@/auth/session';
import { Icon } from '@/components/icon';
import { showToast } from '@/components/toast';
import { createPass, resetDemoData } from '@/db/queries';
import { avatarUrl } from '@/lib/avatar';
import { directionsUrl, formatRating } from '@/lib/format';
import { openStatus, type DayHours, type OpenTone } from '@/lib/hours';
import { B, T, shadowSm } from '@/screens/b/theme';

/** Design A's brand mark, used in Design C's Design B header. */
export function AvocadoLogo({ size = 20 }: { size?: number }) {
  return (
    <Text style={{ fontSize: size, lineHeight: size + 4 }} accessibilityLabel="Chomp avocado logo">
      🥑
    </Text>
  );
}

/** Where tapping the 🥑 in a Design C tab header goes: that side's home screen. */
export const goDinerHome = () => router.navigate('/home');
export const goBusinessHome = () => router.navigate('/business/dashboard');

/** Header right side: the diner's avatar (opens Profile) or a Sign in pill for guests. */
export function HeaderAccount() {
  const { user } = useAuth();
  if (!user) {
    return (
      <Pressable accessibilityRole="button" onPress={() => router.push('/sign-in')} style={styles.signInPill}>
        <Text style={[T.subheadline, { color: B.white, fontWeight: '600' }]}>Sign in</Text>
      </Pressable>
    );
  }
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Open your profile" onPress={() => router.navigate('/profile')}>
      {user.avatar ? (
        <Image source={avatarUrl(user.avatar)} style={styles.avatar} contentFit="cover" accessible={false} />
      ) : (
        <View style={[styles.avatar, styles.avatarFallback]}>
          <Icon name="person" size={18} color={B.white} />
        </View>
      )}
    </Pressable>
  );
}

const TONE_COLOR: Record<OpenTone, string> = { open: B.secondary, soon: '#B25E00', closed: B.error };

/** "● Open · until 10 PM" in green / amber / red. */
export function OpenStatusText({ hours, compact }: { hours: DayHours[]; compact?: boolean }) {
  const status = openStatus(hours);
  const color = TONE_COLOR[status.tone];
  return (
    <View style={styles.statusRow}>
      <View style={[styles.statusDot, { backgroundColor: color }]} />
      <Text style={[compact ? T.caption1 : T.footnote, { color, fontWeight: '600' }]} numberOfLines={1}>
        {status.label}
      </Text>
    </View>
  );
}

/** "★ 4.8 (212)", or "New" for a dish nobody has rated yet. */
export function RatingBadge({ avg, count, large }: { avg: number; count: number; large?: boolean }) {
  if (count === 0) {
    return (
      <View style={[styles.rating, large && styles.ratingLarge]} accessibilityLabel="New, no ratings yet">
        <Text style={[large ? T.footnote : T.caption2, { color: B.primaryContainer, fontWeight: '700' }]}>NEW · no ratings yet</Text>
      </View>
    );
  }
  return (
    <View style={[styles.rating, large && styles.ratingLarge]} accessibilityLabel={`Rated ${formatRating(avg)} from ${count} ratings`}>
      <Text style={{ color: B.accent, fontSize: large ? 15 : 12 }}>★</Text>
      <Text style={[large ? T.headline : T.caption1, { color: B.onSurface, fontWeight: '700' }]}>{formatRating(avg)}</Text>
      <Text style={[large ? T.footnote : T.caption2, { color: B.onSurfaceVariant, fontWeight: '500' }]}>({count})</Text>
    </View>
  );
}

/** Green chip proving the user's own rating was saved. */
export function MyRatingChip({ rating }: { rating: number }) {
  return (
    <View style={styles.myRating}>
      <Icon name="check_circle" size={12} color={B.secondary} />
      <Text style={[T.caption2, { color: B.secondary, fontWeight: '700' }]}>You rated {rating}★</Text>
    </View>
  );
}

export function DishThumb({
  image,
  emoji,
  size = 72,
  rank,
}: {
  image: string | null;
  emoji: string;
  size?: number;
  rank?: number;
}) {
  return (
    <View style={[styles.thumb, { width: size, height: size }]}>
      {image ? (
        <Image source={image} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} accessible={false} />
      ) : (
        <Text style={{ fontSize: size * 0.45 }}>{emoji}</Text>
      )}
      {rank !== undefined && <Text style={styles.rank}>#{rank}</Text>}
    </View>
  );
}

export function openDirections(address: string) {
  Linking.openURL(directionsUrl(address)).catch(() => showToast('Could not open Maps'));
}

/**
 * "Get QR pass" for a dish. Guests are sent to sign in first. Saving a pass (or tapping
 * "View QR pass") opens the Profile tab, where the QR is, closing the screens above it.
 */
export function useGetPass() {
  const { user } = useAuth();
  const [busyId, setBusyId] = useState<string | null>(null);

  const getPass = async (dish: { id: string; restaurant_id: string; has_pass: number }) => {
    if (!user) {
      showToast('Sign in to save a QR pass', '🔒');
      router.push({ pathname: '/sign-in', params: { returnTo: 'back' } });
      return;
    }
    if (dish.has_pass) {
      router.dismissTo('/profile');
      return;
    }
    setBusyId(dish.id);
    try {
      await createPass(dish.restaurant_id, dish.id);
      showToast('QR pass saved to your profile', '🎟️');
      router.dismissTo('/profile');
    } catch (error) {
      console.warn('[pass] create failed', error);
      showToast('Could not save the pass — try again');
    } finally {
      setBusyId(null);
    }
  };

  return { getPass, busyId };
}

export function PassButton({
  hasPass,
  busy,
  primary,
  onPress,
  style,
}: {
  hasPass: boolean;
  busy?: boolean;
  primary?: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const filled = primary && !hasPass;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [
        styles.passBtn,
        filled ? styles.passBtnPrimary : hasPass ? styles.passBtnHeld : styles.passBtnSecondary,
        (pressed || busy) && { opacity: 0.75 },
        style,
      ]}>
      <Icon name={hasPass ? 'check_circle' : 'qr_code'} size={16} color={filled ? B.white : hasPass ? B.secondary : B.primaryContainer} />
      <Text style={[T.subheadline, { fontWeight: '600', color: filled ? B.white : hasPass ? B.secondary : B.primaryContainer }]}>
        {busy ? 'Saving…' : hasPass ? 'View QR pass' : 'Get QR pass'}
      </Text>
    </Pressable>
  );
}

/** Design B pill segmented control. */
export function Segmented<V extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: V; label: string }[];
  value: V;
  onChange: (v: V) => void;
}) {
  return (
    <View style={styles.segmented} accessibilityRole="tablist">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(o.value)}
            style={[styles.segment, active && styles.segmentActive]}>
            <Text style={[T.subheadline, { fontWeight: '600', color: active ? B.onSurface : B.onSurfaceVariant }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/**
 * Clears passes, purchases, ratings and signed-up businesses for both phones.
 * Two-tap confirm so it works the same on iOS and web.
 */
export function ResetDemoButton() {
  return (
    <ConfirmFooterButton
      icon="restart_alt"
      label="Reset demo data"
      armedLabel="Tap again: clears passes, ratings & new accounts"
      onConfirm={async () => {
        try {
          await resetDemoData();
          // Reset removes accounts made by sign-up, possibly this one.
          const stillHere = await refreshAccount();
          showToast(stillHere ? 'Demo data cleared on both phones' : 'Demo data cleared, including this test account', '🧹');
        } catch (e) {
          showToast(e instanceof Error ? e.message : 'Could not reset — try again');
        }
      }}
    />
  );
}

/**
 * A footer button that needs a second tap within 5 seconds: for actions that are hard to undo
 * (Reset demo data, Delete account) or that sign you out (switching apps).
 */
export function ConfirmFooterButton({
  icon,
  label,
  armedLabel,
  onConfirm,
  color = B.error,
}: {
  icon: Parameters<typeof Icon>[0]['name'];
  label: string;
  /** Says what the second tap will do. */
  armedLabel: string;
  onConfirm: () => void | Promise<void>;
  color?: string;
}) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 5000);
    return () => clearTimeout(t);
  }, [armed]);

  const press = async () => {
    if (!armed) return setArmed(true);
    setArmed(false);
    await onConfirm();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={armed ? undefined : 'Tap twice to confirm'}
      onPress={press}
      style={[styles.footerBtn, armed && styles.footerBtnArmed]}>
      <Icon name={icon} size={18} color={armed ? B.white : color} />
      <Text style={[T.subheadline, { color: armed ? B.white : color, fontWeight: '600', flexShrink: 1, textAlign: 'center' }]}>
        {armed ? armedLabel : label}
      </Text>
    </Pressable>
  );
}

/** White full-width footer button (profile screens). */
export function FooterButton({
  icon,
  label,
  onPress,
  color = B.onSurfaceVariant,
}: {
  icon: Parameters<typeof Icon>[0]['name'];
  label: string;
  onPress: () => void;
  color?: string;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.footerBtn, pressed && { opacity: 0.85 }]}>
      <Icon name={icon} size={18} color={color} />
      <Text style={[T.subheadline, { color, fontWeight: '600' }]}>{label}</Text>
    </Pressable>
  );
}

/** Bolds the part of `text` that matches the search query. */
export function Highlight({ text, query, style }: { text: string; query: string; style?: StyleProp<TextStyle> }) {
  const q = query.trim();
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return <Text style={style}>{text}</Text>;
  return (
    <Text style={style}>
      {text.slice(0, i)}
      <Text style={{ color: B.primaryContainer, fontWeight: '700' }}>{text.slice(i, i + q.length)}</Text>
      {text.slice(i + q.length)}
    </Text>
  );
}

const styles = StyleSheet.create({
  signInPill: {
    height: 32,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: B.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: B.container },
  avatarFallback: { backgroundColor: B.primary, alignItems: 'center', justifyContent: 'center' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(255,107,0,0.1)',
    alignSelf: 'flex-start',
  },
  ratingLarge: { paddingHorizontal: 10, paddingVertical: 5, gap: 4 },
  myRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(0,110,40,0.1)',
    alignSelf: 'flex-start',
  },
  thumb: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: B.container,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rank: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    color: B.white,
    fontSize: 10,
    fontWeight: '700',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 6,
    overflow: 'hidden',
  },
  passBtn: {
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  passBtnPrimary: { backgroundColor: B.primaryContainer, boxShadow: '0 4px 10px rgba(255,96,0,0.25)' },
  passBtnSecondary: { backgroundColor: B.citrusFill },
  passBtnHeld: { backgroundColor: 'rgba(0,110,40,0.1)' },
  footerBtn: {
    minHeight: 46,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: B.lowest,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    boxShadow: shadowSm,
  },
  footerBtnArmed: { backgroundColor: B.error },
  segmented: { flexDirection: 'row', backgroundColor: B.container, borderRadius: 12, padding: 3 },
  segment: { flex: 1, height: 34, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  segmentActive: { backgroundColor: B.lowest, boxShadow: '0 1px 3px rgba(0,0,0,0.12)' },
});
