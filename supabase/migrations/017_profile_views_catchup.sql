-- Already applied in production; kept so a fresh database matches.
-- Profile views counter: column + RPC that bumps it for visible profiles only.
alter table public.prestataire_profiles
  add column if not exists views integer not null default 0;

create or replace function public.increment_profile_views(presta_id uuid)
returns void
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  update public.prestataire_profiles
  set views = views + 1
  where id = presta_id and is_visible = true;
end;
$$;
