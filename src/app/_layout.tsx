import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { initAuth } from '@/auth/session';
import { DesignToggle } from '@/components/design-toggle';
import { ToastHost } from '@/components/toast';
import { Colors } from '@/constants/theme';
import { DesignProvider } from '@/design/design-context';

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: Colors.orange, background: Colors.white },
};

export default function RootLayout() {
  // Fonts for the desktop web design. Screens render with the system font until loaded.
  useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  // Restore the signed-in diner from the on-device database (Design C).
  useEffect(() => {
    initAuth();
  }, []);

  return (
    <DesignProvider>
      <ThemeProvider value={theme}>
        {/* The status bar sits over the white A/B toggle bar, so it's always dark. */}
        <StatusBar style="dark" />
        <View style={{ flex: 1 }}>
          <DesignToggle />
          {/* Nested provider: screens below the toggle bar get a top inset of 0. */}
          <SafeAreaProvider style={{ flex: 1 }}>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="index" />
              <Stack.Screen name="create-account" />
              <Stack.Screen name="sign-in" options={{ presentation: 'modal' }} />
              <Stack.Screen name="business/sign-in" />
              <Stack.Screen name="business/signup" />
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="restaurant/[id]" />
              <Stack.Screen name="business/profile" />
              {/* Design C demo flow */}
              <Stack.Screen name="search" options={{ animation: 'fade' }} />
              <Stack.Screen name="dish/[name]" />
              <Stack.Screen name="pass/[id]" options={{ presentation: 'modal' }} />
              <Stack.Screen name="review/[orderId]" />
            </Stack>
            <ToastHost />
          </SafeAreaProvider>
        </View>
      </ThemeProvider>
    </DesignProvider>
  );
}
