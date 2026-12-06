import { Tabs } from 'expo-router/js-tabs';
import { Text, type ColorValue } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Colors } from '@/constants/theme';
import { useDesign } from '@/design/design-context';
import { TAB_BAR, useTabBarStyles } from '@/screens/b/tab-bar';
import { B } from '@/screens/b/theme';

function EmojiIcon({ emoji, focused }: { emoji: string; focused: boolean }) {
  return <Text style={{ fontSize: 18, opacity: focused ? 1 : 0.6 }}>{emoji}</Text>;
}

export default function TabsLayout() {
  const { design } = useDesign();
  // Design C uses Design B's navigation.
  const isB = design === 'B' || design === 'C';
  const tabBar = useTabBarStyles();

  const icon = (emoji: string, symbol: IconName) =>
    function TabIcon({ focused, color }: { focused: boolean; color: ColorValue }) {
      return isB ? <Icon name={symbol} size={TAB_BAR.iconSize} color={color} /> : <EmojiIcon emoji={emoji} focused={focused} />;
    };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: isB ? B.primaryContainer : Colors.orange,
        tabBarInactiveTintColor: isB ? B.onSurfaceVariant : Colors.textMuted,
        ...(isB ? tabBar : { tabBarLabelStyle: { fontSize: 10, fontWeight: '600' } }),
        // The web design navigates with its top nav bar instead of tabs.
        tabBarStyle:
          design === 'W' ? { display: 'none' } : isB ? tabBar.tabBarStyle : { borderTopColor: Colors.border },
      }}>
      <Tabs.Screen name="home" options={{ title: 'Home', tabBarIcon: icon('🏠', 'restaurant') }} />
      {/* Dish playlists: Design C only. */}
      <Tabs.Screen
        name="library"
        options={{ title: 'Your Library', tabBarIcon: icon('📚', 'library_books'), href: design === 'C' ? undefined : null }}
      />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon('👤', 'account_circle') }} />
    </Tabs>
  );
}
