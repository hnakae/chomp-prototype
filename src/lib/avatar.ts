// Profile photos: pick one from the photo library, shrink it, and keep it in Supabase Storage
// (the public "avatars" bucket, one folder per account; see the profile_photos migration).
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import { supabase } from '@/lib/supabase';

const BUCKET = 'avatars';
/** Photos are stored at most this wide: plenty for an avatar, and quick to upload. */
const MAX_SIZE = 512;

/** The image to show for a profile's avatar: a full URL (seeded demo accounts) or a stored photo. */
export function avatarUrl(avatar: string | null | undefined) {
  if (!avatar) return null;
  if (/^https?:\/\//.test(avatar)) return avatar;
  return supabase.storage.from(BUCKET).getPublicUrl(avatar).data.publicUrl;
}

/**
 * Opens the photo library with a square crop (iOS always crops square). Returns a small JPEG on
 * the device, or null when the person cancels.
 */
export async function pickProfilePhoto(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
  });
  if (result.canceled || !result.assets?.length) return null;

  const photo = result.assets[0];
  const context =
    photo.width > MAX_SIZE
      ? ImageManipulator.manipulate(photo.uri).resize({ width: MAX_SIZE, height: null })
      : ImageManipulator.manipulate(photo.uri);
  const image = await context.renderAsync();
  const saved = await image.saveAsync({ compress: 0.8, format: SaveFormat.JPEG });
  return saved.uri;
}

/** Uploads a photo into the account's folder and returns its storage path. */
export async function uploadProfilePhoto(userId: string, localUri: string) {
  const body = await fetch(localUri).then((res) => res.arrayBuffer());
  // A new name per upload, so phones never show a cached old photo.
  const path = `${userId}/avatar-${Date.now()}.jpg`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, body, {
    contentType: 'image/jpeg',
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) throw new Error(error.message || 'Could not upload the photo. Try again.');
  return path;
}

/** Deletes the account's stored photos, except `keep` (the current one). */
export async function removeProfilePhotos(userId: string, keep?: string) {
  const { data, error } = await supabase.storage.from(BUCKET).list(userId);
  if (error) throw new Error(error.message);
  const old = (data ?? []).map((f) => `${userId}/${f.name}`).filter((path) => path !== keep);
  if (old.length) await supabase.storage.from(BUCKET).remove(old);
}
