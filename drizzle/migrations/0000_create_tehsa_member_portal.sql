create type public.app_role as enum ('member', 'admin', 'super_admin');
create type public.member_status as enum ('pending', 'approved', 'rejected');
create type public.post_type as enum ('news', 'event', 'opportunity');
create type public.banner_type as enum ('general', 'membership_fee');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  registration_number text not null unique,
  email text not null unique,
  phone text not null,
  year_of_study text not null,
  status public.member_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.profiles to authenticated;
grant update (full_name, phone, year_of_study) on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  type public.post_type not null,
  title text not null,
  body text not null,
  event_date timestamptz,
  venue text,
  poster_url text,
  deadline timestamptz,
  link text,
  published boolean not null default true,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.posts to anon;
grant select, insert, update, delete on public.posts to authenticated;
grant all on public.posts to service_role;
alter table public.posts enable row level security;

create table public.likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
grant select, insert, delete on public.likes to authenticated;
grant all on public.likes to service_role;
alter table public.likes enable row level security;

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.comments to authenticated;
grant all on public.comments to service_role;
alter table public.comments enable row level security;

create table public.banners (
  id uuid primary key default gen_random_uuid(),
  type public.banner_type not null default 'general',
  title text not null,
  body text not null,
  pay_bill_or_phone text,
  amount text,
  instructions text,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.banners to anon;
grant select, insert, update, delete on public.banners to authenticated;
grant all on public.banners to service_role;
alter table public.banners enable row level security;

create table public.instagram_posts (
  id uuid primary key default gen_random_uuid(),
  url text not null unique,
  caption text,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.instagram_posts to anon;
grant select, insert, update, delete on public.instagram_posts to authenticated;
grant all on public.instagram_posts to service_role;
alter table public.instagram_posts enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon, authenticated;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create or replace function public.is_admin(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.user_roles r join public.profiles p on p.id = r.user_id
    where r.user_id = _user_id and r.role in ('admin', 'super_admin') and p.status = 'approved'
  )
$$;
revoke execute on function public.is_admin(uuid) from public, anon, authenticated;
grant execute on function public.is_admin(uuid) to authenticated, service_role;

create or replace function public.is_super_admin(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = 'super_admin')
$$;
revoke execute on function public.is_super_admin(uuid) from public, anon, authenticated;
grant execute on function public.is_super_admin(uuid) to authenticated, service_role;

create or replace function public.is_approved_member(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = _user_id and status = 'approved')
$$;
revoke execute on function public.is_approved_member(uuid) from public, anon, authenticated;
grant execute on function public.is_approved_member(uuid) to authenticated, service_role;

create or replace function public.approved_member_count()
returns bigint language sql stable security definer set search_path = public as $$
  select count(*) from public.profiles where status = 'approved'
$$;
revoke execute on function public.approved_member_count() from public, anon, authenticated;
grant execute on function public.approved_member_count() to anon, authenticated, service_role;

create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, registration_number, email, phone, year_of_study)
  values (
    new.id,
    trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')),
    upper(trim(coalesce(new.raw_user_meta_data ->> 'registration_number', ''))),
    lower(new.email),
    trim(coalesce(new.raw_user_meta_data ->> 'phone', '')),
    coalesce(new.raw_user_meta_data ->> 'year_of_study', '')
  );
  insert into public.user_roles (user_id, role) values (new.id, 'member');
  return new;
end;
$$;
revoke execute on function public.handle_new_auth_user() from public, anon, authenticated;
create trigger on_auth_user_created_tehsa after insert on auth.users
for each row execute function public.handle_new_auth_user();

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end;
$$;
revoke execute on function public.set_updated_at() from public, anon, authenticated;
create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger posts_set_updated_at before update on public.posts for each row execute function public.set_updated_at();
create trigger comments_set_updated_at before update on public.comments for each row execute function public.set_updated_at();
create trigger banners_set_updated_at before update on public.banners for each row execute function public.set_updated_at();

create or replace function public.validate_post_fields()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.type = 'event' and (new.event_date is null or nullif(trim(coalesce(new.venue, '')), '') is null) then
    raise exception 'Events require a date and venue';
  end if;
  if new.type = 'opportunity' and (new.deadline is null or nullif(trim(coalesce(new.link, '')), '') is null) then
    raise exception 'Opportunities require a deadline and link';
  end if;
  return new;
end;
$$;
revoke execute on function public.validate_post_fields() from public, anon, authenticated;
create trigger posts_validate_fields before insert or update on public.posts for each row execute function public.validate_post_fields();

create or replace function public.review_member(_member_id uuid, _status public.member_status)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin(auth.uid()) then raise exception 'Admin access required'; end if;
  if _status not in ('approved', 'rejected') then raise exception 'Invalid review status'; end if;
  update public.profiles set status = _status where id = _member_id and status = 'pending';
  if not found then raise exception 'Pending member not found'; end if;
end;
$$;
revoke execute on function public.review_member(uuid, public.member_status) from public, anon, authenticated;
grant execute on function public.review_member(uuid, public.member_status) to authenticated, service_role;

create or replace function public.set_admin_role(_email text, _make_admin boolean)
returns void language plpgsql security definer set search_path = public as $$
declare target_id uuid;
begin
  if not public.is_super_admin(auth.uid()) then raise exception 'Super admin access required'; end if;
  select id into target_id from public.profiles where email = lower(trim(_email)) and status = 'approved';
  if target_id is null then raise exception 'Approved member not found'; end if;
  if target_id = auth.uid() then raise exception 'You cannot change your own admin rights'; end if;
  if public.is_super_admin(target_id) then raise exception 'Super admin rights cannot be changed here'; end if;
  if _make_admin then
    delete from public.user_roles where user_id = target_id and role = 'member';
    insert into public.user_roles (user_id, role) values (target_id, 'admin') on conflict do nothing;
  else
    delete from public.user_roles where user_id = target_id and role = 'admin';
    insert into public.user_roles (user_id, role) values (target_id, 'member') on conflict do nothing;
  end if;
end;
$$;
revoke execute on function public.set_admin_role(text, boolean) from public, anon, authenticated;
grant execute on function public.set_admin_role(text, boolean) to authenticated, service_role;

create policy "Own profile or admin read" on public.profiles for select to authenticated
using (id = (select auth.uid()) or (select public.is_admin((select auth.uid()))));
create policy "Own limited profile update" on public.profiles for update to authenticated
using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "Own roles or admin read" on public.user_roles for select to authenticated
using (user_id = (select auth.uid()) or (select public.is_admin((select auth.uid()))));

create policy "Public published posts" on public.posts for select to anon using (published = true);
create policy "Published or admin posts" on public.posts for select to authenticated
using (published = true or (select public.is_admin((select auth.uid()))));
create policy "Admins create posts" on public.posts for insert to authenticated
with check ((select public.is_admin((select auth.uid()))));
create policy "Admins update posts" on public.posts for update to authenticated
using ((select public.is_admin((select auth.uid())))) with check ((select public.is_admin((select auth.uid()))));
create policy "Admins delete posts" on public.posts for delete to authenticated
using ((select public.is_admin((select auth.uid()))));

create policy "Approved members read likes" on public.likes for select to authenticated
using ((select public.is_approved_member((select auth.uid()))));
create policy "Approved members like" on public.likes for insert to authenticated
with check (user_id = (select auth.uid()) and (select public.is_approved_member((select auth.uid()))));
create policy "Own likes or admin delete" on public.likes for delete to authenticated
using (user_id = (select auth.uid()) or (select public.is_admin((select auth.uid()))));

create policy "Approved members read comments" on public.comments for select to authenticated
using ((select public.is_approved_member((select auth.uid()))));
create policy "Approved members comment" on public.comments for insert to authenticated
with check (user_id = (select auth.uid()) and (select public.is_approved_member((select auth.uid()))));
create policy "Own comments update" on public.comments for update to authenticated
using (user_id = (select auth.uid()) and (select public.is_approved_member((select auth.uid()))))
with check (user_id = (select auth.uid()) and (select public.is_approved_member((select auth.uid()))));
create policy "Own comments or admin delete" on public.comments for delete to authenticated
using (user_id = (select auth.uid()) or (select public.is_admin((select auth.uid()))));

create policy "Public active banners" on public.banners for select to anon using (active = true);
create policy "Active or admin banners" on public.banners for select to authenticated
using (active = true or (select public.is_admin((select auth.uid()))));
create policy "Admins create banners" on public.banners for insert to authenticated
with check ((select public.is_admin((select auth.uid()))));
create policy "Admins update banners" on public.banners for update to authenticated
using ((select public.is_admin((select auth.uid())))) with check ((select public.is_admin((select auth.uid()))));
create policy "Admins delete banners" on public.banners for delete to authenticated
using ((select public.is_admin((select auth.uid()))));

create policy "Public active Instagram posts" on public.instagram_posts for select to anon using (active = true);
create policy "Active or admin Instagram posts" on public.instagram_posts for select to authenticated
using (active = true or (select public.is_admin((select auth.uid()))));
create policy "Admins create Instagram posts" on public.instagram_posts for insert to authenticated
with check ((select public.is_admin((select auth.uid()))));
create policy "Admins update Instagram posts" on public.instagram_posts for update to authenticated
using ((select public.is_admin((select auth.uid())))) with check ((select public.is_admin((select auth.uid()))));
create policy "Admins delete Instagram posts" on public.instagram_posts for delete to authenticated
using ((select public.is_admin((select auth.uid()))));

create index profiles_status_idx on public.profiles (status, created_at desc);
create index user_roles_user_id_idx on public.user_roles (user_id);
create index posts_type_created_idx on public.posts (type, created_at desc);
create index posts_author_id_idx on public.posts (author_id);
create index likes_user_id_idx on public.likes (user_id);
create index comments_post_created_idx on public.comments (post_id, created_at);
create index comments_user_id_idx on public.comments (user_id);
create index banners_active_order_idx on public.banners (active, sort_order);
create index instagram_active_order_idx on public.instagram_posts (active, sort_order);

create policy "Public poster images" on storage.objects for select to public using (bucket_id = 'posters');
create policy "Admins upload poster images" on storage.objects for insert to authenticated
with check (bucket_id = 'posters' and (select public.is_admin((select auth.uid()))));
create policy "Admins update poster images" on storage.objects for update to authenticated
using (bucket_id = 'posters' and (select public.is_admin((select auth.uid()))))
with check (bucket_id = 'posters' and (select public.is_admin((select auth.uid()))));
create policy "Admins delete poster images" on storage.objects for delete to authenticated
using (bucket_id = 'posters' and (select public.is_admin((select auth.uid()))));

insert into public.posts (type, title, body, published) values
('news', 'Welcome to TEHSA online', 'Our new digital home brings association news, events and opportunities together. Create your member account to join the conversation.', true);
insert into public.posts (type, title, body, event_date, venue, published) values
('event', 'TEHSA Meet & Greet', 'Meet fellow environmental health students, hear what the association is planning and share your ideas for the year ahead.', '2027-01-23 13:00:00+00', 'MUHAS campus', true);
insert into public.posts (type, title, body, deadline, link, published) values
('opportunity', 'Call for student volunteers', 'Express your interest in supporting TEHSA activities and community outreach. Contact the association for the available roles.', '2027-02-12 23:59:59+00', 'mailto:tehsamuhas1@gmail.com', true);
insert into public.banners (type, title, body, active, sort_order) values
('general', 'Your voice belongs here', 'Join TEHSA and help shape a healthier, cleaner and more sustainable community.', true, 1);
