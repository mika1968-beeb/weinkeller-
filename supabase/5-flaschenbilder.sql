-- Flaschenbilder: geschützter Bildspeicher, den nur Mitglieder deines Kellers sehen und bearbeiten können.
-- Einmal im Supabase SQL Editor ausführen (kann gefahrlos mehrfach ausgeführt werden).

-- 1. Speicher anlegen: nicht öffentlich, nur Bilder, höchstens 5 MB je Bild
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('flaschenbilder', 'flaschenbilder', false, 5242880, array['image/jpeg','image/png'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- 2. Zugriff nur für Mitglieder
drop policy if exists "Flaschenbilder lesen" on storage.objects;
drop policy if exists "Flaschenbilder hochladen" on storage.objects;
drop policy if exists "Flaschenbilder löschen" on storage.objects;
create policy "Flaschenbilder lesen" on storage.objects
  for select to authenticated using (bucket_id = 'flaschenbilder' and public.ist_mitglied());
create policy "Flaschenbilder hochladen" on storage.objects
  for insert to authenticated with check (bucket_id = 'flaschenbilder' and public.ist_mitglied());
create policy "Flaschenbilder löschen" on storage.objects
  for delete to authenticated using (bucket_id = 'flaschenbilder' and public.ist_mitglied());
