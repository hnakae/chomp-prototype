import { Tabs } from 'expo-router/js-tabs';
import type { ColorValue } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { useDesign } from '@/design/design-context';
import { B } from '@/screens/b/theme';

// Design C business app: Design B bottom tabs. Designs A, B and Web keep their single
// business profile screen, so the tab bar is hidden for them.
export default function BusinessTabsLayout() {
  const { design } = useDesign();
  const icon = (symbol: IconName) =>
    function TabIcon({ color }: { color: ColorValue }) {
      return <Icon name={symbol} size={24} color={color} />;
    };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: B.primaryContainer,
        tabBarInactiveTintColor: B.onSurfaceVariant,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarStyle:
          design === 'C'
            ? { backgroundColor: 'rgba(250,249,254,0.92)', borderTopWidth: 0, boxShadow: '0 -1px 12px rgba(0,0,0,0.03)' }
            : { display: 'none' },
      }}>
      <Tabs.Screen name="dashboard" options={{ title: 'Dashboard', tabBarIcon: icon('storefront') }} />
      <Tabs.Screen name="scan" options={{ title: 'Scan', tabBarIcon: icon('qr_code_scanner') }} />
      <Tabs.Screen name="menu" options={{ title: 'Menu', tabBarIcon: icon('restaurant_menu') }} />
      <Tabs.Screen name="account" options={{ title: 'Profile', tabBarIcon: icon('account_circle') }} />
    </Tabs>
  );
}
