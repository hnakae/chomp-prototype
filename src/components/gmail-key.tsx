// "@gmail.com" key for email fields: one tap finishes the address and moves on to the password.
// iOS: a key pinned just above the keyboard while the email field is focused. It follows the
// keyboard with the same animation React Native's KeyboardAvoidingView uses. Android: a key under
// the email field, since this can't reliably sit above the Android keyboard without a new library.
import { useEffect, useState } from 'react';
import { Keyboard, type KeyboardEvent, LayoutAnimation, Platform, Pressable, StyleSheet, Text } from 'react-native';

import { Colors, Radius } from '@/constants/theme';

/** "hiro", "hiro@" or "hiro@g" → "hiro@gmail.com". Nothing typed yet → "". */
export function withGmail(email: string) {
  const name = email.trim().split('@')[0];
  return name ? `${name}@gmail.com` : '';
}

type Props = {
  email: string;
  /** True while the email field is focused: the key only shows then. */
  visible: boolean;
  /** Gets the finished address. The screen sets it and focuses the password field. */
  onPick: (email: string) => void;
};

function GmailButton({ email, onPick, style }: Omit<Props, 'visible'> & { style: object }) {
  const full = withGmail(email);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Add @gmail.com"
      disabled={!full}
      hitSlop={6}
      onPress={() => onPick(full)}
      style={({ pressed }) => [style, (pressed || !full) && { opacity: full ? 0.7 : 0.45 }]}>
      <Text style={styles.label}>@gmail.com</Text>
    </Pressable>
  );
}

/**
 * iOS only. Render it as the last child of the screen's full-height root, outside any scroll view.
 * It stays mounted so it hears the keyboard open even before the email field reports focus.
 */
export function GmailKeyAboveKeyboard(props: Props) {
  const keyboardHeight = useKeyboardHeight();
  if (Platform.OS !== 'ios' || !props.visible || keyboardHeight === 0) return null;
  return <GmailButton {...props} style={[styles.floating, { bottom: keyboardHeight + 8 }]} />;
}

/** Android only. Render it right under the email field. */
export function GmailKeyUnderField(props: Props) {
  if (Platform.OS === 'ios' || !props.visible) return null;
  return <GmailButton {...props} style={styles.inline} />;
}

function useKeyboardHeight() {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    const animate = (e: KeyboardEvent) => {
      if (e.duration) {
        LayoutAnimation.configureNext({
          duration: e.duration,
          update: { duration: e.duration, type: LayoutAnimation.Types.keyboard },
        });
      }
    };
    const shown = Keyboard.addListener('keyboardWillShow', (e) => {
      animate(e);
      setHeight(e.endCoordinates.height);
    });
    const hidden = Keyboard.addListener('keyboardWillHide', (e) => {
      animate(e);
      setHeight(0);
    });
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);
  return height;
}

const styles = StyleSheet.create({
  floating: {
    position: 'absolute',
    left: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radius.pill,
    backgroundColor: Colors.white,
    shadowColor: Colors.black,
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  inline: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.white,
  },
  label: { fontSize: 16, fontWeight: '600', color: Colors.text },
});
