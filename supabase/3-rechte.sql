-- Zugriffsrechte für angemeldete Nutzer (neue Supabase-Projekte vergeben sie nicht mehr automatisch).
-- Wer was sehen darf, regeln weiterhin die Mitglieder-Regeln (Row Level Security).
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.orte, public.weine, public.flaschen, public.mitglieder to authenticated;
grant execute on function public.ist_mitglied() to authenticated;
