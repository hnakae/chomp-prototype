import { setStatusBarStyle } from 'expo-status-bar';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

/**
 * White status bar text (clock, battery) while this screen is in front, for the dark business
 * screens. Goes back to the app's normal dark text when the screen closes or another screen
 * opens on top of it.
 */
export function useLightStatusBar(enabled = true) {
  useFocusEffect(
    useCallback(() => {
      if (!enabled) return;
      setStatusBarStyle('light');
      return () => setStatusBarStyle('dark');
    }, [enabled]),
  );
}
