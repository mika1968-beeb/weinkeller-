-- Weinkeller: einmal im Supabase SQL Editor ausführen.
-- Drei Tabellen mit gleichem Aufbau; jede Zeile gehört genau einem Konto.
do $$
declare t text;
begin
  foreach t in array array['orte','weine','flaschen'] loop
    execute format($f$
      create table if not exists public.%1$I (
        user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
        id text not null,
        data jsonb not null,
        updated_at timestamptz not null default now(),
        primary key (user_id, id)
      );
      alter table public.%1$I enable row level security;
      grant select, insert, update, delete on public.%1$I to authenticated;
      drop policy if exists "eigene Zeilen" on public.%1$I;
      create policy "eigene Zeilen" on public.%1$I
        for all to authenticated
        using (user_id = auth.uid())
        with check (user_id = auth.uid());
    $f$, t);
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;
