-- Profile photos: diners pick a picture from their phone's photo library.
--
-- Files live in the public "avatars" storage bucket, in a folder named after the account
-- ("<account id>/avatar-<time>.jpg"). Anyone can view them by URL; only the account itself can
-- upload, replace, list or delete files in its folder. profiles.avatar keeps either such a path
-- or, for the seeded demo accounts, a full image URL.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Profile photos: owners list their folder" on storage.objects
  for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Profile photos: owners upload to their folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Profile photos: owners replace their files" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Profile photos: owners delete their files" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Sets (or, with null, clears) the signed-in account's profile photo. The photo must already be
-- uploaded to the account's own folder.
create function public.set_my_avatar(p_path text) returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Sign in first.';
  end if;
  if p_path is not null then
    if p_path !~ ('^' || v_uid::text || '/[A-Za-z0-9._-]+$') then
      raise exception 'That photo isn''t in your folder.';
    end if;
    if not exists (select 1 from storage.objects o where o.bucket_id = 'avatars' and o.name = p_path) then
      raise exception 'Upload the photo first.';
    end if;
  end if;
  update profiles set avatar = p_path where id = v_uid;
  return profile_json(v_uid);
end;
$$;

revoke execute on function public.set_my_avatar(text) from public, anon;
grant execute on function public.set_my_avatar(text) to authenticated;
