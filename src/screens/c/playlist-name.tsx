// Name your playlist — Design C: a big centered name field, like Spotify's. Creates a new dish
// playlist and opens it, or renames one (when an `id` is passed).
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { createPlaylist, nextPlaylistName, renamePlaylist, usePlaylist } from '@/lib/playlists';
import { B, T } from '@/screens/b/theme';

export default function PlaylistNameC() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = usePlaylist(id);
  const [placeholder] = useState(() => existing?.name ?? nextPlaylistName());
  const [name, setName] = useState(existing?.name ?? '');
  const renaming = !!existing;

  const submit = () => {
    const finalName = name.trim() || placeholder;
    if (existing) {
      renamePlaylist(existing.id, finalName);
      router.back();
      return;
    }
    const playlist = createPlaylist(finalName);
    router.replace({ pathname: '/playlist/[id]', params: { id: playlist.id } });
  };

  return (
    <KeyboardAvoidingView behavior={process.env.EXPO_OS === 'ios' ? 'padding' : undefined} style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <View style={styles.body}>
        <Text style={[T.title2, { color: B.onSurface, textAlign: 'center' }]}>{renaming ? 'Rename your playlist' : 'Name your playlist'}</Text>
        <TextInput
          autoFocus
          value={name}
          onChangeText={setName}
          placeholder={placeholder}
          placeholderTextColor={B.outline}
          selectionColor={B.primaryContainer}
          returnKeyType="done"
          onSubmitEditing={submit}
          maxLength={60}
          accessibilityLabel="Playlist name"
          style={styles.input}
        />
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" onPress={() => router.back()} style={({ pressed }) => [styles.btn, styles.cancel, pressed && { opacity: 0.7 }]}>
            <Text style={[T.headline, { color: B.onSurface }]}>Cancel</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={submit} style={({ pressed }) => [styles.btn, styles.create, pressed && { opacity: 0.85 }]}>
            <Text style={[T.headline, { color: B.white }]}>{renaming ? 'Save' : 'Create'}</Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: B.surface },
  body: { flex: 1, justifyContent: 'center', gap: 28, paddingHorizontal: 28 },
  input: {
    fontSize: 30,
    fontWeight: '700',
    color: B.onSurface,
    textAlign: 'center',
    paddingVertical: 10,
    borderBottomWidth: 2,
    borderBottomColor: B.primaryContainer,
  },
  actions: { flexDirection: 'row', justifyContent: 'center', gap: 12 },
  btn: { height: 48, minWidth: 120, paddingHorizontal: 24, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  cancel: { backgroundColor: B.container },
  create: { backgroundColor: B.primaryContainer },
});
