import { Tabs } from 'expo-router/js-tabs';
import type { ColorValue } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { useDesign } from '@/design/design-context';
import { TAB_BAR, useTabBarStyles } from '@/screens/b/tab-bar';
import { B } from '@/screens/b/theme';

// Design C business app: Design B bottom tabs. Designs A, B and Web keep their single
// business profile screen, so the tab bar is hidden for them.
export default function BusinessTabsLayout() {
  const { design } = useDesign();
  const tabBar = useTabBarStyles();
  const icon = (symbol: IconName) =>
    function TabIcon({ color }: { color: ColorValue }) {
      return <Icon name={symbol} size={TAB_BAR.iconSize} color={color} />;
    };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: B.primaryContainer,
        tabBarInactiveTintColor: B.onSurfaceVariant,
        ...tabBar,
        tabBarStyle: design === 'C' ? tabBar.tabBarStyle : { display: 'none' },
      }}>
      <Tabs.Screen name="dashboard" options={{ title: 'Dashboard', tabBarIcon: icon('storefront') }} />
      <Tabs.Screen name="scan" options={{ title: 'Scan', tabBarIcon: icon('qr_code_scanner') }} />
      <Tabs.Screen name="menu" options={{ title: 'Menu', tabBarIcon: icon('restaurant_menu') }} />
      <Tabs.Screen name="account" options={{ title: 'Profile', tabBarIcon: icon('account_circle') }} />
    </Tabs>
  );
}
