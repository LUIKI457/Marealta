-- Aplicada no projeto JogoPerfeito (sa-east-1) em 2026-11-27.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-zA-Z0-9_]{3,20}$'),
  display_name text check (char_length(display_name) <= 30),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.characters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  coins bigint not null default 0 check (coins >= 0),
  xp bigint not null default 0 check (xp >= 0),
  level int not null default 1 check (level >= 1),
  pos_x real not null default 0,
  pos_y real not null default 0,
  appearance jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.characters enable row level security;

create policy "profiles_select_authenticated" on public.profiles
  for select to authenticated using (true);
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "characters_select_own" on public.characters
  for select to authenticated using (user_id = (select auth.uid()));

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (username, display_name, avatar_url) on public.profiles to authenticated;
revoke all on public.characters from anon, authenticated;
grant select on public.characters to authenticated;

create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username)
  values (new.id, 'jogador_' || substr(replace(new.id::text, '-', ''), 1, 8));
  insert into public.characters (user_id) values (new.id);
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.save_position(p_x real, p_y real)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then raise exception 'não autenticado'; end if;
  update public.characters
     set pos_x = greatest(-5000, least(5000, p_x)),
         pos_y = greatest(-5000, least(5000, p_y)),
         updated_at = now()
   where user_id = (select auth.uid());
end;
$$;
revoke execute on function public.save_position(real, real) from public, anon;
grant execute on function public.save_position(real, real) to authenticated;
