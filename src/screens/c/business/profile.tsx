// Business Profile — Design C business tab: the Design B "Store Details & Contact" card and
// hours, built from the shared database, plus switching roles and resetting the demo.
import { router } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { deleteAccount, signOutBusiness } from '@/auth/session';
import { Icon, type IconName } from '@/components/icon';
import { showToast } from '@/components/toast';
import { useDbQuery } from '@/db/client';
import { restaurantDetail, type User } from '@/db/queries';
import { todaysHours, weekRows } from '@/lib/hours';
import { B, T } from '@/screens/b/theme';
import { Card, SectionLabel, Separator, TabHeader } from '@/screens/b/ui';

import { AvocadoLogo, ConfirmFooterButton, FooterButton, goBusinessHome, OpenStatusText, openDirections, ResetDemoButton } from '../parts';
import { OwnerOnly } from './parts';

export default function BusinessProfileC() {
  return <OwnerOnly>{(owner) => <Profile owner={owner} restaurantId={owner.restaurant_id} />}</OwnerOnly>;
}

function Profile({ owner, restaurantId }: { owner: User; restaurantId: string }) {
  const insets = useSafeAreaInsets();
  const { data } = useDbQuery(`biz-profile:${restaurantId}`, () => restaurantDetail(restaurantId));

  const signOut = async () => {
    await signOutBusiness();
    router.replace('/business/sign-in');
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <TabHeader
        title="Business Profile"
        logo={<AvocadoLogo />}
        onLogoPress={goBusinessHome}
        logoLabel="Go to Dashboard"
        right={
          <Pressable accessibilityRole="button" accessibilityLabel="Sign out of the business" hitSlop={8} onPress={signOut} style={styles.headerBtn}>
            <Icon name="logout" size={20} color={B.onSurfaceVariant} />
          </Pressable>
        }
      />
      {data ? (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 24 }}>
          <Card style={styles.identity}>
            <View style={styles.logo}>
              <Text style={{ fontSize: 30 }}>{data.restaurant.emoji}</Text>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[T.title3, { color: B.onSurface }]}>{data.restaurant.name}</Text>
              <Text style={[T.footnote, { color: B.onSurfaceVariant }]}>
                {data.restaurant.cuisine} • {data.restaurant.area}
              </Text>
              <OpenStatusText hours={data.hours} compact />
            </View>
          </Card>

          <View>
            <SectionLabel>Store Details & Contact</SectionLabel>
            <Card style={{ borderRadius: 16, overflow: 'hidden' }}>
              <InfoRow icon="schedule" text={`Today: ${todaysHours(data.hours)}`} />
              <Separator inset={56} />
              <InfoRow icon="location_on" text={data.restaurant.address} onPress={() => openDirections(data.restaurant.address)} />
              {data.restaurant.phone ? (
                <>
                  <Separator inset={56} />
                  <InfoRow
                    icon="call"
                    text={data.restaurant.phone}
                    onPress={() => Linking.openURL(`tel:${data.restaurant.phone.replace(/[^0-9+]/g, '')}`).catch(() => showToast('Could not start a call'))}
                  />
                </>
              ) : null}
              {data.restaurant.website ? (
                <>
                  <Separator inset={56} />
                  <InfoRow icon="language" text={data.restaurant.website} link />
                </>
              ) : null}
            </Card>
          </View>

          <View>
            <SectionLabel>Hours</SectionLabel>
            <Card style={{ borderRadius: 16, paddingVertical: 6 }}>
              {weekRows(data.hours).map((row) => (
                <View key={row.day} style={styles.hoursRow}>
                  <Text style={[T.subheadline, { color: B.onSurface, fontWeight: row.isToday ? '700' : '400' }]}>{row.name}</Text>
                  <Text style={[T.subheadline, { color: row.isToday ? B.primaryContainer : B.onSurfaceVariant, fontWeight: row.isToday ? '700' : '400' }]}>
                    {row.hours}
                  </Text>
                </View>
              ))}
            </Card>
          </View>

          <View style={{ gap: 10 }}>
            <FooterButton
              icon="visibility"
              label="View public page"
              color={B.primaryContainer}
              onPress={() => router.push({ pathname: '/restaurant/[id]', params: { id: restaurantId } })}
            />
            <ConfirmFooterButton
              icon="restaurant"
              label="Switch to diner app"
              armedLabel="Tap again: signs you out, then opens the diner app"
              color={B.onSurfaceVariant}
              onConfirm={async () => {
                // One account per phone: diners browse as guests or sign in with their own login.
                await signOutBusiness();
                router.replace('/home');
              }}
            />
            <ResetDemoButton />
            <FooterButton icon="logout" label="Sign Out" onPress={signOut} />
            <ConfirmFooterButton
              icon="delete"
              label="Delete account"
              armedLabel="Tap again: deletes your account and your business page"
              onConfirm={async () => {
                try {
                  await deleteAccount();
                  showToast('Your account and business page were deleted', '👋');
                  router.replace('/business/sign-in');
                } catch (e) {
                  showToast(e instanceof Error ? e.message : 'Could not delete the account — try again');
                }
              }}
            />
            <Text style={[T.caption1, { color: B.outline, textAlign: 'center' }]}>Signed in as {owner.email}</Text>
          </View>
        </ScrollView>
      ) : null}
    </View>
  );
}

function InfoRow({ icon, text, link, onPress }: { icon: IconName; text: string; link?: boolean; onPress?: () => void }) {
  return (
    <Pressable accessibilityRole={onPress ? 'button' : undefined} disabled={!onPress} onPress={onPress} style={styles.infoRow}>
      <View style={styles.infoLeft}>
        <View style={styles.infoIcon}>
          <Icon name={icon} size={18} color={B.onSurface} />
        </View>
        <Text style={[T.body, { color: link ? B.primaryContainer : B.onSurface, fontWeight: '500', flexShrink: 1 }]}>{text}</Text>
      </View>
      {onPress && <Icon name="chevron_right" size={18} color={B.outline} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.grouped },
  headerBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 16 },
  logo: { width: 60, height: 60, borderRadius: 14, backgroundColor: B.citrusFill, alignItems: 'center', justifyContent: 'center' },
  infoRow: {
    minHeight: 50,
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  infoLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flexShrink: 1 },
  infoIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: B.container,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hoursRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 8 },
});
