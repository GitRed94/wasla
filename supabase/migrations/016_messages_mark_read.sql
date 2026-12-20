-- Let the recipient of a message mark it as read.
-- RLS: only a conversation participant who is NOT the sender may update a message.
-- Trigger: logged-in users (auth.uid() not null) may only set read_at from NULL to a
-- value; every other column must stay unchanged. Dashboard / service role
-- (auth.uid() null) pass through.
drop policy if exists "Recipients can mark messages read" on public.messages;

create policy "Recipients can mark messages read"
  on public.messages for update
  using (
    sender_id <> auth.uid()
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
      and (c.client_id = auth.uid() or c.prestataire_id = auth.uid())
    )
  )
  with check (
    sender_id <> auth.uid()
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
      and (c.client_id = auth.uid() or c.prestataire_id = auth.uid())
    )
  );

create or replace function public.restrict_message_update()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if auth.uid() is not null and not (
    old.read_at is null
    and new.read_at is not null
    and new.id is not distinct from old.id
    and new.conversation_id is not distinct from old.conversation_id
    and new.sender_id is not distinct from old.sender_id
    and new.content is not distinct from old.content
    and new.created_at is not distinct from old.created_at
    and new.is_flagged is not distinct from old.is_flagged
  ) then
    raise exception 'messages_read_only';
  end if;
  return new;
end;
$$;

drop trigger if exists restrict_message_update on public.messages;

create trigger restrict_message_update
  before update on public.messages
  for each row execute function public.restrict_message_update();
