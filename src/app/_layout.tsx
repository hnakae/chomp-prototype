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
import { LiveUpdates } from '@/db/live';
import { DesignProvider } from '@/design/design-context';
import { B } from '@/screens/b/theme';
import { glassSheets } from '@/screens/c/library-parts';

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: Colors.orange, background: Colors.white },
};

/** Bottom sheets sized to their content, with a grabber (Liquid Glass on iOS 26+). */
const sheet = {
  presentation: 'formSheet',
  sheetAllowedDetents: 'fitToContents',
  sheetGrabberVisible: true,
  contentStyle: { backgroundColor: glassSheets ? 'transparent' : B.surface },
} as const;

/**
 * Create account, Confirm email and Forgot password open from the sign-in sheet as well as from
 * normal pages. The sign-in sheet passes sheet=1, and then they open as sheets too: a normal page
 * there would be hidden behind the sheet on iOS. Elsewhere they push as normal pages.
 */
const sheetFromSignIn = ({ route }: { route: { params?: object } }) => ({
  presentation: (route.params as { sheet?: string } | undefined)?.sheet ? ('modal' as const) : ('card' as const),
});

export default function RootLayout() {
  // Fonts for the desktop web design. Screens render with the system font until loaded.
  useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  // Restore who is signed in on this phone (diner and business, Design C).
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
              <Stack.Screen name="create-account" options={sheetFromSignIn} />
              <Stack.Screen name="verify-email" options={sheetFromSignIn} />
              <Stack.Screen name="forgot-password" options={sheetFromSignIn} />
              {/* Opens on its own after sign-up (landOn closes the sign-in screens first). */}
              <Stack.Screen name="add-photo" options={{ gestureEnabled: false }} />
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
              {/* Design C Your Library: dish playlists */}
              <Stack.Screen name="playlist/[id]" />
              <Stack.Screen name="playlist/new" options={sheet} />
              <Stack.Screen name="playlist/sort" options={sheet} />
              <Stack.Screen name="playlist/options" options={sheet} />
              <Stack.Screen name="playlist/dish-options" options={sheet} />
              <Stack.Screen name="playlist/name" options={{ presentation: 'modal' }} />
              <Stack.Screen name="playlist/add-dishes" options={{ presentation: 'modal' }} />
              <Stack.Screen name="playlist/add-to" options={{ presentation: 'modal' }} />
              {/* Design C business app */}
              <Stack.Screen name="business/(tabs)" />
              <Stack.Screen name="business/verify/[id]" options={{ presentation: 'modal' }} />
            </Stack>
            <LiveUpdates />
            <ToastHost />
          </SafeAreaProvider>
        </View>
      </ThemeProvider>
    </DesignProvider>
  );
}
