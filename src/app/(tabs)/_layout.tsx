import { Tabs } from 'expo-router/js-tabs';
import { Text, type ColorValue } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Colors } from '@/constants/theme';
import { useDesign } from '@/design/design-context';
import { B } from '@/screens/b/theme';

function EmojiIcon({ emoji, focused }: { emoji: string; focused: boolean }) {
  return <Text style={{ fontSize: 18, opacity: focused ? 1 : 0.6 }}>{emoji}</Text>;
}

export default function TabsLayout() {
  const { design } = useDesign();
  // Design C uses Design B's navigation.
  const isB = design === 'B' || design === 'C';

  const icon = (emoji: string, symbol: IconName) =>
    function TabIcon({ focused, color }: { focused: boolean; color: ColorValue }) {
      return isB ? <Icon name={symbol} size={24} color={color} /> : <EmojiIcon emoji={emoji} focused={focused} />;
    };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: isB ? B.primaryContainer : Colors.orange,
        tabBarInactiveTintColor: isB ? B.onSurfaceVariant : Colors.textMuted,
        tabBarLabelStyle: { fontSize: isB ? 11 : 10, fontWeight: '600' },
        // The web design navigates with its top nav bar instead of tabs.
        tabBarStyle:
          design === 'W'
            ? { display: 'none' }
            : isB
              ? { backgroundColor: 'rgba(250,249,254,0.92)', borderTopWidth: 0, boxShadow: '0 -1px 12px rgba(0,0,0,0.03)' }
              : { borderTopColor: Colors.border },
      }}>
      <Tabs.Screen name="home" options={{ title: 'Home', tabBarIcon: icon('🏠', 'restaurant') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon('👤', 'account_circle') }} />
    </Tabs>
  );
}
