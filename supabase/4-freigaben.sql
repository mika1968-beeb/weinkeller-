-- Freigaben: nur Verwalter dürfen Weine als frei / lieber fragen / reserviert markieren
-- und Mitglieder verwalten. Alle anderen sehen und nutzen den Keller ganz normal.
-- Einmal im Supabase SQL Editor ausführen (kann gefahrlos mehrfach ausgeführt werden).

-- 1. Rolle je Mitglied. Wer zuerst Mitglied war (du), wird Verwalter, alle anderen Mitglied.
alter table public.mitglieder add column if not exists rolle text not null default 'mitglied';
update public.mitglieder set rolle = 'verwalter'
  where hinzugefuegt_am = (select min(hinzugefuegt_am) from public.mitglieder);

-- 2. Prüft, ob das angemeldete Konto Verwalter ist
create or replace function public.ist_verwalter() returns boolean
  language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.mitglieder where email = lower(auth.jwt() ->> 'email') and rolle = 'verwalter');
$$;
grant execute on function public.ist_verwalter() to authenticated;

-- 3. Mitgliederliste: alle Mitglieder dürfen sie lesen, nur Verwalter dürfen sie ändern
drop policy if exists "Mitglieder" on public.mitglieder;
drop policy if exists "Mitglieder lesen" on public.mitglieder;
drop policy if exists "Verwalter ändern" on public.mitglieder;
create policy "Mitglieder lesen" on public.mitglieder
  for select to authenticated using (public.ist_mitglied());
create policy "Verwalter ändern" on public.mitglieder
  for all to authenticated using (public.ist_verwalter()) with check (public.ist_verwalter());
