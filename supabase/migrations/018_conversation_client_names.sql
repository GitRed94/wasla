-- Migration 018: let a prestataire see the FIRST NAME of the clients they talk to.
--
-- NOT applied to the live project until the owner says so; the UI works without it
-- (the Messages screen falls back to the generic "Client" label when this function
-- is missing or returns an error).
--
-- Why a function: profiles RLS stops a prestataire from reading a client's profile.
-- This narrow security definer function returns ONLY (conversation_id, first_name),
-- and ONLY for conversations where the caller is the prestataire. No other column
-- of profiles is ever returned.
create or replace function public.conversation_client_names()
returns table (conversation_id uuid, first_name text)
language sql
stable
security definer
set search_path = public
as $$
  select c.id, p.first_name
  from public.conversations c
  join public.profiles p on p.id = c.client_id
  where c.prestataire_id = auth.uid()
$$;

-- PostgreSQL grants EXECUTE to PUBLIC by default: remove it, then allow signed-in users only.
revoke all on function public.conversation_client_names() from public, anon;
grant execute on function public.conversation_client_names() to authenticated;
