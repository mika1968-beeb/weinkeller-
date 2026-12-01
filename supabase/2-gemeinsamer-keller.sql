-- Gemeinsamer Keller: alle freigeschalteten Mitglieder sehen und bearbeiten denselben Bestand.
-- Einmal im Supabase SQL Editor ausführen (kann gefahrlos mehrfach ausgeführt werden).

-- 1. Mitgliederliste (E-Mail-Adressen, die Zugriff haben)
create table if not exists public.mitglieder (
  email text primary key,
  hinzugefuegt_am timestamptz not null default now()
);
alter table public.mitglieder enable row level security;

-- Alle bisherigen Konten werden Mitglieder (im Moment nur dein eigenes)
insert into public.mitglieder (email)
  select lower(email) from auth.users where email is not null
  on conflict do nothing;

-- 2. Prüft, ob das angemeldete Konto Mitglied ist
create or replace function public.ist_mitglied() returns boolean
  language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.mitglieder where email = lower(auth.jwt() ->> 'email'));
$$;
grant execute on function public.ist_mitglied() to authenticated;

drop policy if exists "Mitglieder" on public.mitglieder;
create policy "Mitglieder" on public.mitglieder
  for all to authenticated using (public.ist_mitglied()) with check (public.ist_mitglied());

-- 3. Bestandstabellen: ein gemeinsamer Datensatz pro Eintrag, Zugriff für alle Mitglieder
do $$
declare t text;
begin
  foreach t in array array['orte','weine','flaschen'] loop
    execute format('alter table public.%I drop constraint if exists %I', t, t || '_pkey');
    execute format('alter table public.%I add primary key (id)', t);
    execute format('drop policy if exists "eigene Zeilen" on public.%I', t);
    execute format('drop policy if exists "Mitglieder" on public.%I', t);
    execute format('create policy "Mitglieder" on public.%I for all to authenticated using (public.ist_mitglied()) with check (public.ist_mitglied())', t);
  end loop;
end $$;
-- Zugriffsrechte für angemeldete Nutzer (neue Supabase-Projekte vergeben sie nicht mehr automatisch).
-- Wer was sehen darf, regeln weiterhin die Mitglieder-Regeln (Row Level Security).
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.orte, public.weine, public.flaschen, public.mitglieder to authenticated;
grant execute on function public.ist_mitglied() to authenticated;
