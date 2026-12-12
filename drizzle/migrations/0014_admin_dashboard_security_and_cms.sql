-- MFA-aware role helpers
create or replace function public.mfa_ok() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((auth.jwt() ->> 'aal') = 'aal2', false)
      or not exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified')
$$;

create or replace function public.has_role(_user_id uuid, _role app_role) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
     and (_user_id is distinct from auth.uid() or public.mfa_ok())
$$;

create or replace function public.is_staff(_user_id uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id)
     and (_user_id is distinct from auth.uid() or public.mfa_ok())
$$;

create or replace function public.can_manage(_user_id uuid, _area text) returns boolean language sql stable security definer set search_path = public as $$
  select (_user_id is distinct from auth.uid() or public.mfa_ok()) and exists (
    select 1 from public.user_roles r where r.user_id = _user_id and (
      r.role = 'admin' or r.role::text = any (case _area
        when 'content' then array['content_manager','editor']
        when 'programmes' then array['programme_manager']
        when 'impact' then array['programme_manager']
        when 'finance' then array['finance_officer']
        when 'project_finance' then array['finance_officer','programme_manager']
        when 'campaigns' then array['programme_manager','finance_officer','content_manager','editor']
        when 'volunteers' then array['volunteer_coordinator']
        when 'cases' then array['case_officer']
        else array[]::text[] end)))
$$;
revoke execute on function public.can_manage(uuid, text) from public, anon;
grant execute on function public.can_manage(uuid, text) to authenticated, service_role;
grant execute on function public.mfa_ok() to authenticated, service_role;

-- Least privilege: replace generic staff checks with area checks
do $$
declare
  m record; r record; nq text; nc text;
  pat text := '(\(\s*SELECT\s+is_staff\(\(\s*SELECT\s+auth\.uid\(\)\s+AS\s+uid\)\)\s+AS\s+is_staff\)|is_staff\(auth\.uid\(\)\))';
begin
  for m in select * from (values
    ('posts','content'),('media_albums','content'),('media_items','content'),('partnership_sections','content'),
    ('messages','content'),('partnership_inquiries','content'),
    ('programs','programmes'),('projects','programmes'),('events','programmes'),('event_registrations','programmes'),
    ('campaigns','campaigns'),('donations','finance'),('project_finances','project_finance'),
    ('volunteer_applications','volunteers'),('volunteer_hours','volunteers'),('assistance_requests','cases')) v(t, a)
  loop
    for r in select policyname, qual, with_check from pg_policies where schemaname = 'public' and tablename = m.t loop
      nq := regexp_replace(r.qual, pat, format('(SELECT public.can_manage((SELECT auth.uid()), %L))', m.a), 'g');
      nc := regexp_replace(r.with_check, pat, format('(SELECT public.can_manage((SELECT auth.uid()), %L))', m.a), 'g');
      if nq is distinct from r.qual or nc is distinct from r.with_check then
        if r.qual is not null and r.with_check is not null then
          execute format('alter policy %I on public.%I using (%s) with check (%s)', r.policyname, m.t, nq, nc);
        elsif r.qual is not null then
          execute format('alter policy %I on public.%I using (%s)', r.policyname, m.t, nq);
        else
          execute format('alter policy %I on public.%I with check (%s)', r.policyname, m.t, nc);
        end if;
      end if;
    end loop;
  end loop;
end $$;

-- No automatic admin for the first sign-up
drop trigger if exists on_auth_user_created_admin on auth.users;
drop function if exists public.handle_first_admin();

-- Audit log
create table public.audit_logs (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  actor_id uuid,
  actor_email text,
  action text not null,
  entity text not null,
  entity_id text,
  summary text not null default '',
  details jsonb not null default '{}'::jsonb
);
create index audit_logs_created_idx on public.audit_logs (created_at desc);
create index audit_logs_actor_idx on public.audit_logs (actor_id, created_at desc);
alter table public.audit_logs enable row level security;
grant select on public.audit_logs to authenticated;
grant all on public.audit_logs to service_role;
create policy "admins or own audit read" on public.audit_logs for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')) or actor_id = (select auth.uid()));

create or replace function public.audit_row_change() returns trigger language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid(); rec jsonb; old_j jsonb; act text; changed text[]; summ text := ''; eid text;
begin
  if uid is null then return coalesce(new, old); end if;
  if tg_op = 'DELETE' then rec := to_jsonb(old); act := 'delete';
  elsif tg_op = 'INSERT' then rec := to_jsonb(new); act := 'create';
  else
    rec := to_jsonb(new); old_j := to_jsonb(old); act := 'update';
    select array_agg(k) into changed from jsonb_object_keys(rec) k where rec -> k is distinct from old_j -> k and k <> 'updated_at';
    if changed is null then return new; end if;
    if 'published' = any (changed) then
      act := case when (rec ->> 'published')::boolean then 'publish' else 'unpublish' end;
    elsif 'status' = any (changed) then
      act := 'status_change'; summ := coalesce(old_j ->> 'status', '') || ' → ' || coalesce(rec ->> 'status', '');
    end if;
  end if;
  if tg_table_name = 'user_roles' then
    eid := rec ->> 'user_id'; summ := coalesce(rec ->> 'role', '');
  else
    eid := coalesce(rec ->> 'id', rec ->> 'project_id', rec ->> 'slug');
    if summ = '' then summ := coalesce(rec ->> 'title', rec ->> 'label', rec ->> 'slug', ''); end if;
  end if;
  insert into public.audit_logs (actor_id, actor_email, action, entity, entity_id, summary, details)
  values (uid, auth.jwt() ->> 'email', act, tg_table_name, eid, left(summ, 200),
          jsonb_build_object('changed', to_jsonb(coalesce(changed, '{}'::text[]))));
  return coalesce(new, old);
end $$;
revoke execute on function public.audit_row_change() from public, anon, authenticated;

create or replace function public.log_admin_event(_action text, _entity text, _entity_id text default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or not public.is_staff(auth.uid()) then return; end if;
  if _action not in ('login', 'case_viewed', 'export', 'mfa_enabled') then raise exception 'Unsupported audit action'; end if;
  insert into public.audit_logs (actor_id, actor_email, action, entity, entity_id)
  values (auth.uid(), auth.jwt() ->> 'email', _action, left(coalesce(_entity, ''), 60), left(_entity_id, 80));
end $$;
revoke execute on function public.log_admin_event(text, text, text) from public, anon;
grant execute on function public.log_admin_event(text, text, text) to authenticated;

-- Invitations (single-use, time-limited, hashed token)
create table public.admin_invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  roles public.app_role[] not null,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  used_by uuid,
  revoked boolean not null default false,
  created_by uuid,
  created_at timestamptz not null default now()
);
alter table public.admin_invitations enable row level security;
grant select on public.admin_invitations to authenticated;
grant all on public.admin_invitations to service_role;
create policy "admins read invitations" on public.admin_invitations for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create or replace function public.create_admin_invitation(_email text, _roles public.app_role[], _hours int default 72) returns text
language plpgsql security definer set search_path = public as $$
declare tok text;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Only a Super Admin can invite administrators'; end if;
  if _email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Enter a valid email address'; end if;
  if coalesce(array_length(_roles, 1), 0) = 0 then raise exception 'Choose at least one role'; end if;
  if _hours < 1 or _hours > 168 then raise exception 'Invitations last between 1 hour and 7 days'; end if;
  tok := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into public.admin_invitations (email, roles, token_hash, expires_at, created_by)
  values (lower(trim(_email)), _roles, encode(sha256(convert_to(tok, 'UTF8')), 'hex'), now() + make_interval(hours => _hours), auth.uid());
  return tok;
end $$;

create or replace function public.revoke_admin_invitation(_id uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Not allowed'; end if;
  update public.admin_invitations set revoked = true where id = _id and used_at is null;
end $$;

create or replace function public.accept_admin_invitation(_token text) returns public.app_role[]
language plpgsql security definer set search_path = public as $$
declare inv public.admin_invitations; uemail text; confirmed timestamptz; r public.app_role;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  select * into inv from public.admin_invitations where token_hash = encode(sha256(convert_to(coalesce(_token, ''), 'UTF8')), 'hex') for update;
  if not found or inv.revoked or inv.used_at is not null or inv.expires_at < now() then
    raise exception 'This invitation is invalid, already used or expired';
  end if;
  select email, email_confirmed_at into uemail, confirmed from auth.users where id = auth.uid();
  if lower(uemail) <> inv.email then raise exception 'This invitation was sent to a different email address'; end if;
  if confirmed is null then raise exception 'Confirm your email address first'; end if;
  foreach r in array inv.roles loop
    insert into public.user_roles (user_id, role) values (auth.uid(), r) on conflict (user_id, role) do nothing;
  end loop;
  update public.admin_invitations set used_at = now(), used_by = auth.uid() where id = inv.id;
  return inv.roles;
end $$;
revoke execute on function public.create_admin_invitation(text, public.app_role[], int) from public, anon;
revoke execute on function public.revoke_admin_invitation(uuid) from public, anon;
revoke execute on function public.accept_admin_invitation(text) from public, anon;
grant execute on function public.create_admin_invitation(text, public.app_role[], int) to authenticated;
grant execute on function public.revoke_admin_invitation(uuid) to authenticated;
grant execute on function public.accept_admin_invitation(text) to authenticated;

create or replace function public.admin_list_staff() returns table (user_id uuid, email text, roles text[], last_sign_in_at timestamptz, mfa_enabled boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Not allowed'; end if;
  return query
    select u.id, u.email::text, array_agg(r.role::text order by r.role::text), u.last_sign_in_at,
           exists (select 1 from auth.mfa_factors f where f.user_id = u.id and f.status = 'verified')
    from public.user_roles r join auth.users u on u.id = r.user_id
    group by u.id, u.email, u.last_sign_in_at order by u.email;
end $$;

create or replace function public.admin_set_user_roles(_user_id uuid, _roles public.app_role[]) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Only a Super Admin can change roles'; end if;
  if not ('admin' = any (coalesce(_roles, '{}'))) and exists (select 1 from public.user_roles where user_id = _user_id and role = 'admin')
     and (select count(*) from public.user_roles where role = 'admin') <= 1 then
    raise exception 'At least one Super Admin must remain';
  end if;
  delete from public.user_roles where user_id = _user_id and not (role = any (coalesce(_roles, '{}')));
  insert into public.user_roles (user_id, role) select _user_id, x from unnest(coalesce(_roles, '{}')) x on conflict (user_id, role) do nothing;
end $$;
revoke execute on function public.admin_list_staff() from public, anon;
revoke execute on function public.admin_set_user_roles(uuid, public.app_role[]) from public, anon;
grant execute on function public.admin_list_staff() to authenticated;
grant execute on function public.admin_set_user_roles(uuid, public.app_role[]) to authenticated;

-- Navigation
create table public.nav_items (
  id uuid primary key default gen_random_uuid(),
  location text not null default 'header' check (location in ('header', 'footer')),
  parent_id uuid references public.nav_items(id) on delete cascade,
  label text not null check (char_length(label) between 1 and 60),
  href text not null,
  external boolean not null default false,
  visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint nav_items_safe_href check (
    (external and href ~ '^(https://|http://|mailto:|tel:)[^\s<>"'']+$')
    or (not external and href ~ '^/([^/\s][^\s<>"'']*)?$'))
);
create index nav_items_parent_idx on public.nav_items (parent_id);
create index nav_items_location_idx on public.nav_items (location, sort_order);
alter table public.nav_items enable row level security;
grant select on public.nav_items to anon;
grant select, insert, update, delete on public.nav_items to authenticated;
grant all on public.nav_items to service_role;
create policy "public read visible nav" on public.nav_items for select to anon using (visible);
create policy "read nav" on public.nav_items for select to authenticated using (visible or (select public.can_manage((select auth.uid()), 'site')));
create policy "admin insert nav" on public.nav_items for insert to authenticated with check ((select public.can_manage((select auth.uid()), 'site')));
create policy "admin update nav" on public.nav_items for update to authenticated using ((select public.can_manage((select auth.uid()), 'site'))) with check ((select public.can_manage((select auth.uid()), 'site')));
create policy "admin delete nav" on public.nav_items for delete to authenticated using ((select public.can_manage((select auth.uid()), 'site')));
create trigger nav_items_touch before update on public.nav_items for each row execute function public.touch_updated_at();

insert into public.nav_items (location, label, href, sort_order) values
  ('header','About','/about',10),('header','Programmes','/programs',20),('header','Projects','/projects',30),
  ('header','Campaigns','/campaigns',40),('header','News','/news',50),('header','Gallery','/gallery',60),
  ('header','Get involved','/get-involved',70),('header','Request help','/request-assistance',80),('header','Contact','/contact',90),
  ('footer','About','/about',10),('footer','Programmes','/programs',20),('footer','Projects','/projects',30),
  ('footer','Campaigns','/campaigns',40),('footer','News','/news',50),('footer','Gallery','/gallery',60),
  ('footer','Get involved','/get-involved',70),('footer','Request help','/request-assistance',80),('footer','Contact','/contact',90),
  ('footer','Donate','/donate',100);

-- Page documents with drafts, publishing and revisions
create table public.page_documents (
  slug text primary key check (slug ~ '^[a-z0-9-]{1,60}$'),
  title text not null default '',
  draft jsonb not null default '{"sections": []}'::jsonb,
  published jsonb,
  status text not null default 'draft' check (status in ('draft', 'published', 'unpublished')),
  seo_title text not null default '',
  seo_description text not null default '',
  og_image_url text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid
);
alter table public.page_documents enable row level security;
grant select, insert, update, delete on public.page_documents to authenticated;
grant all on public.page_documents to service_role;
create policy "content read pages" on public.page_documents for select to authenticated using ((select public.can_manage((select auth.uid()), 'content')));
create policy "content insert pages" on public.page_documents for insert to authenticated with check ((select public.can_manage((select auth.uid()), 'content')));
create policy "content update pages" on public.page_documents for update to authenticated using ((select public.can_manage((select auth.uid()), 'content'))) with check ((select public.can_manage((select auth.uid()), 'content')));
create policy "admin delete pages" on public.page_documents for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')) and slug <> 'home');
create trigger page_documents_touch before update on public.page_documents for each row execute function public.touch_updated_at();

create table public.page_revisions (
  id uuid primary key default gen_random_uuid(),
  slug text not null references public.page_documents(slug) on delete cascade,
  title text not null default '',
  content jsonb not null,
  seo jsonb not null default '{}'::jsonb,
  note text not null default '',
  created_by uuid,
  created_at timestamptz not null default now()
);
create index page_revisions_slug_idx on public.page_revisions (slug, created_at desc);
alter table public.page_revisions enable row level security;
grant select, insert on public.page_revisions to authenticated;
grant all on public.page_revisions to service_role;
create policy "content read revisions" on public.page_revisions for select to authenticated using ((select public.can_manage((select auth.uid()), 'content')));
create policy "content add revisions" on public.page_revisions for insert to authenticated with check ((select public.can_manage((select auth.uid()), 'content')));

create or replace function public.get_published_page(_slug text) returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('slug', slug, 'title', title, 'content', published, 'seo_title', seo_title,
    'seo_description', seo_description, 'og_image_url', og_image_url, 'published_at', published_at)
  from public.page_documents where slug = _slug and status = 'published' and published is not null
$$;
create or replace function public.list_published_pages() returns table (slug text, title text) language sql stable security definer set search_path = public as $$
  select slug, title from public.page_documents where status = 'published' and published is not null and slug <> 'home' order by title
$$;
grant execute on function public.get_published_page(text) to anon, authenticated;
grant execute on function public.list_published_pages() to anon, authenticated;

insert into public.page_documents (slug, title) values ('home', 'Homepage');

-- Newsletter
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  name text not null default '' check (char_length(name) <= 120),
  status text not null default 'subscribed' check (status in ('subscribed', 'unsubscribed')),
  consent boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index newsletter_email_key on public.newsletter_subscribers (lower(email));
alter table public.newsletter_subscribers enable row level security;
grant insert on public.newsletter_subscribers to anon;
grant select, insert, update, delete on public.newsletter_subscribers to authenticated;
grant all on public.newsletter_subscribers to service_role;
create policy "public subscribe" on public.newsletter_subscribers for insert to anon with check (consent and status = 'subscribed');
create policy "subscribe or content insert" on public.newsletter_subscribers for insert to authenticated with check ((consent and status = 'subscribed') or (select public.can_manage((select auth.uid()), 'content')));
create policy "content read subscribers" on public.newsletter_subscribers for select to authenticated using ((select public.can_manage((select auth.uid()), 'content')));
create policy "content update subscribers" on public.newsletter_subscribers for update to authenticated using ((select public.can_manage((select auth.uid()), 'content'))) with check ((select public.can_manage((select auth.uid()), 'content')));
create policy "content delete subscribers" on public.newsletter_subscribers for delete to authenticated using ((select public.can_manage((select auth.uid()), 'content')));

-- Reports & publications
create table public.reports_publications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text not null default '',
  category text not null default 'report',
  year integer,
  file_url text,
  cover_url text,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.reports_publications enable row level security;
grant select on public.reports_publications to anon;
grant select, insert, update, delete on public.reports_publications to authenticated;
grant all on public.reports_publications to service_role;
create policy "public read reports" on public.reports_publications for select to anon using (published);
create policy "read reports" on public.reports_publications for select to authenticated using (published or (select public.can_manage((select auth.uid()), 'content')));
create policy "content insert reports" on public.reports_publications for insert to authenticated with check ((select public.can_manage((select auth.uid()), 'content')));
create policy "content update reports" on public.reports_publications for update to authenticated using ((select public.can_manage((select auth.uid()), 'content'))) with check ((select public.can_manage((select auth.uid()), 'content')));
create policy "content delete reports" on public.reports_publications for delete to authenticated using ((select public.can_manage((select auth.uid()), 'content')));
create trigger reports_touch before update on public.reports_publications for each row execute function public.touch_updated_at();

-- Impact statistics (shown publicly only when verified and published)
create table public.impact_stats (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  value numeric not null default 0,
  suffix text not null default '',
  description text not null default '',
  verified boolean not null default false,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.impact_stats enable row level security;
grant select on public.impact_stats to anon;
grant select, insert, update, delete on public.impact_stats to authenticated;
grant all on public.impact_stats to service_role;
create policy "public read verified stats" on public.impact_stats for select to anon using (published and verified);
create policy "read stats" on public.impact_stats for select to authenticated using ((published and verified) or (select public.can_manage((select auth.uid()), 'impact')) or (select public.can_manage((select auth.uid()), 'content')));
create policy "impact insert stats" on public.impact_stats for insert to authenticated with check ((select public.can_manage((select auth.uid()), 'impact')));
create policy "impact update stats" on public.impact_stats for update to authenticated using ((select public.can_manage((select auth.uid()), 'impact'))) with check ((select public.can_manage((select auth.uid()), 'impact')));
create policy "impact delete stats" on public.impact_stats for delete to authenticated using ((select public.can_manage((select auth.uid()), 'impact')));
create trigger impact_touch before update on public.impact_stats for each row execute function public.touch_updated_at();

-- Website settings additions
alter table public.site_settings
  add column if not exists copyright_text text not null default '',
  add column if not exists footer_text text not null default '',
  add column if not exists primary_color text,
  add column if not exists accent_color text,
  add column if not exists seo_title text not null default '',
  add column if not exists seo_description text not null default '',
  add column if not exists maintenance_mode boolean not null default false,
  add column if not exists maintenance_message text not null default '',
  add column if not exists newsletter_enabled boolean not null default true,
  add column if not exists newsletter_intro text not null default '',
  add column if not exists donation_currency text not null default 'UGX',
  add column if not exists donation_amounts text not null default '';
alter table public.site_settings add constraint site_settings_colors_hex check (
  (primary_color is null or primary_color ~ '^#[0-9a-fA-F]{6}$') and (accent_color is null or accent_color ~ '^#[0-9a-fA-F]{6}$'));

-- Audit triggers
do $$
declare t text;
begin
  foreach t in array array['site_settings','user_roles','posts','programs','projects','campaigns','donations','assistance_requests',
    'events','media_items','media_albums','nav_items','page_documents','about_sections','team_members','partners',
    'reports_publications','impact_stats','volunteer_applications','admin_invitations','project_finances','messages','newsletter_subscribers']
  loop
    execute format('create trigger audit_%1$s after insert or update or delete on public.%1$I for each row execute function public.audit_row_change()', t);
  end loop;
end $$;