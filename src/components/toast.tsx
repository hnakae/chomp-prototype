import { useEffect, useSyncExternalStore } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Toast = { id: number; message: string; emoji?: string };

let current: Toast | null = null;
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/** Shows a short confirmation at the bottom of the screen (works the same on iOS and web). */
export function showToast(message: string, emoji?: string) {
  current = { id: nextId++, message, emoji };
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function ToastHost() {
  const toast = useSyncExternalStore(subscribe, () => current, () => current);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      if (current?.id === toast.id) {
        current = null;
        emit();
      }
    }, 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;
  return (
    <View style={[styles.wrap, { bottom: insets.bottom + 72 }]}>
      <Animated.View key={toast.id} entering={FadeInDown.duration(220)} exiting={FadeOutDown.duration(180)} style={styles.toast}>
        {toast.emoji ? <Text style={styles.emoji}>{toast.emoji}</Text> : null}
        <Text style={styles.text} accessibilityLiveRegion="polite">
          {toast.message}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16, alignItems: 'center', pointerEvents: 'none' },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    maxWidth: 420,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(28,28,30,0.94)',
    boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
  },
  emoji: { fontSize: 16 },
  text: { color: '#FFFFFF', fontSize: 14, fontWeight: '600', flexShrink: 1 },
});
