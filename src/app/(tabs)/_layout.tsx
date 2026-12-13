import { Tabs } from 'expo-router/js-tabs';
import type { ColorValue } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { TAB_BAR, useTabBarStyles } from '@/screens/b/tab-bar';
import { B } from '@/screens/b/theme';

// Design B bottom tabs.
export default function TabsLayout() {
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
      }}>
      <Tabs.Screen name="home" options={{ title: 'Home', tabBarIcon: icon('restaurant') }} />
      <Tabs.Screen name="library" options={{ title: 'Your Library', tabBarIcon: icon('library_books') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon('account_circle') }} />
    </Tabs>
  );
}
