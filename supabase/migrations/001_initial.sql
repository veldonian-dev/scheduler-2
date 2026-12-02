-- Enable secure UUID generation
create extension if not exists pgcrypto;

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  capacity integer not null check (capacity > 0),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (class_id, user_id)
);

create index if not exists registrations_class_id_idx on public.registrations(class_id);
create index if not exists registrations_user_id_idx on public.registrations(user_id);

alter table public.classes enable row level security;
alter table public.registrations enable row level security;

create policy "authenticated users view classes" on public.classes
  for select to authenticated using (true);

create policy "users view own registrations" on public.registrations
  for select to authenticated using (auth.uid() = user_id);

create or replace function public.get_calendar(p_start timestamptz, p_end timestamptz)
returns table (id uuid, title text, description text, starts_at timestamptz, ends_at timestamptz, capacity integer, registered_count bigint, is_registered boolean)
language sql security invoker set search_path = public as $$
  select c.id, c.title, c.description, c.starts_at, c.ends_at, c.capacity,
    (select count(*) from public.registrations r where r.class_id = c.id),
    exists(select 1 from public.registrations r where r.class_id = c.id and r.user_id = auth.uid())
  from public.classes c
  where c.starts_at >= p_start and c.starts_at < p_end
  order by c.starts_at;
$$;

create or replace function public.register_for_class(p_class_id uuid)
returns uuid language plpgsql security invoker set search_path = public as $$
declare v_user_id uuid := auth.uid(); v_registration_id uuid;
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  insert into public.registrations(class_id, user_id)
  select p_class_id, v_user_id
  where not exists(select 1 from public.classes c
    left join public.registrations r on r.class_id = c.id
    where c.id = p_class_id group by c.id, c.capacity
    having c.capacity <= count(r.id))
  and exists(select 1 from public.classes where id = p_class_id)
  on conflict do nothing
  returning id into v_registration_id;
  if v_registration_id is null then
    raise exception 'Class is full or you are already registered';
  end if;
  return v_registration_id;
end;
$$;

create or replace function public.cancel_registration(p_class_id uuid)
returns void language plpgsql security invoker set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  delete from public.registrations where class_id = p_class_id and user_id = auth.uid();
end;
$$;

revoke all on function public.get_calendar(timestamptz,timestamptz) from public;
revoke all on function public.register_for_class(uuid) from public;
revoke all on function public.cancel_registration(uuid) from public;
grant execute on function public.get_calendar(timestamptz,timestamptz) to authenticated;
grant execute on function public.register_for_class(uuid) to authenticated;
grant execute on function public.cancel_registration(uuid) to authenticated;
