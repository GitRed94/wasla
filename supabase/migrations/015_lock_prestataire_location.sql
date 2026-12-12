-- Lock wilaya, commune and years_experience for prestataires after first save.
-- Logged-in users (auth.uid() not null) cannot change a non-null value; setting a
-- previously NULL value is allowed. Dashboard / service role (auth.uid() null) pass through.
create or replace function public.lock_prestataire_location()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if auth.uid() is not null and (
    (old.wilaya is not null and new.wilaya is distinct from old.wilaya)
    or (old.commune is not null and new.commune is distinct from old.commune)
    or (old.years_experience is not null and new.years_experience is distinct from old.years_experience)
  ) then
    raise exception 'location_locked';
  end if;
  return new;
end;
$$;

drop trigger if exists lock_prestataire_location on public.prestataire_profiles;

create trigger lock_prestataire_location
  before update on public.prestataire_profiles
  for each row execute function public.lock_prestataire_location();
