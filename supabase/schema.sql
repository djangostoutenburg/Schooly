-- Schooly: accounts, opslag en proefperiode van 14 dagen.
-- Plak dit hele bestand in Supabase: SQL Editor > New query > Run.
-- Je kunt het veilig vaker uitvoeren.

-- 1. Accounts: één rij per ouder (e-mailadres). De proefperiode start bij het aanmelden.
create table if not exists public.accounts (
  id            uuid primary key references auth.users (id) on delete cascade,
  email         text,
  created_at    timestamptz not null default now(),
  trial_ends_at timestamptz not null default (now() + interval '14 days'),
  paid_until    timestamptz            -- later te vullen door de betaalkoppeling
);

-- 2. Opslag: alle kinderen, voortgang en instellingen van een account als één JSON-document.
create table if not exists public.app_data (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.accounts enable row level security;
alter table public.app_data enable row level security;

-- 3. Mag de ingelogde gebruiker de app gebruiken? Alleen tijdens de proefperiode of met een betaald abonnement.
create or replace function public.has_access()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.accounts a
    where a.id = auth.uid()
      and (a.trial_ends_at > now() or coalesce(a.paid_until > now(), false))
  );
$$;

-- Status voor de app: einde proefperiode, betaald tot en wel/geen toegang.
create or replace function public.account_status()
returns json
language sql stable security definer set search_path = public
as $$
  select json_build_object(
    'trial_ends_at', a.trial_ends_at,
    'paid_until', a.paid_until,
    'access', (a.trial_ends_at > now() or coalesce(a.paid_until > now(), false)),
    'now', now()
  )
  from public.accounts a where a.id = auth.uid();
$$;

revoke all on function public.has_access() from public, anon;
revoke all on function public.account_status() from public, anon;
grant execute on function public.has_access() to authenticated;
grant execute on function public.account_status() to authenticated;

-- 4. Regels (row level security).
-- Accounts: alleen je eigen rij lezen. Niemand kan zijn proefperiode zelf aanpassen
-- (er is bewust geen insert- of update-regel; dat gebeurt alleen via de trigger hieronder).
drop policy if exists "eigen account lezen" on public.accounts;
create policy "eigen account lezen" on public.accounts
  for select to authenticated using (id = auth.uid());

-- Opslag: alleen je eigen gegevens, en alleen zolang je toegang hebt.
-- Na de proefperiode kan het account dus niets meer lezen of opslaan.
drop policy if exists "eigen data lezen" on public.app_data;
create policy "eigen data lezen" on public.app_data
  for select to authenticated using (user_id = auth.uid() and public.has_access());

drop policy if exists "eigen data toevoegen" on public.app_data;
create policy "eigen data toevoegen" on public.app_data
  for insert to authenticated with check (user_id = auth.uid() and public.has_access());

drop policy if exists "eigen data wijzigen" on public.app_data;
create policy "eigen data wijzigen" on public.app_data
  for update to authenticated
  using (user_id = auth.uid() and public.has_access())
  with check (user_id = auth.uid() and public.has_access());

-- 5. Bij elke nieuwe aanmelding automatisch een account met proefperiode en een lege opslag aanmaken.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.accounts (id, email) values (new.id, new.email) on conflict (id) do nothing;
  insert into public.app_data (user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 6. Houd bij wanneer de gegevens voor het laatst zijn opgeslagen.
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

drop trigger if exists app_data_touch on public.app_data;
create trigger app_data_touch
  before update on public.app_data
  for each row execute function public.touch_updated_at();
