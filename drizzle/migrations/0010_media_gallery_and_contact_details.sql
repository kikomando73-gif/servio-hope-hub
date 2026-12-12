alter table public.site_settings
  add column district text,
  add column whatsapp text,
  add column map_verified boolean not null default false;

create table public.media_albums (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.media_albums to anon, authenticated;
grant insert, update, delete on public.media_albums to authenticated;
grant all on public.media_albums to service_role;
alter table public.media_albums enable row level security;
create policy "public read published albums" on public.media_albums for select to anon using (published);
create policy "read albums" on public.media_albums for select to authenticated using (published or (select public.is_staff((select auth.uid()))));
create policy "staff insert albums" on public.media_albums for insert to authenticated with check ((select public.is_staff((select auth.uid()))));
create policy "staff update albums" on public.media_albums for update to authenticated using ((select public.is_staff((select auth.uid())))) with check ((select public.is_staff((select auth.uid()))));
create policy "staff delete albums" on public.media_albums for delete to authenticated using ((select public.is_staff((select auth.uid()))));
create trigger t_media_albums before update on public.media_albums for each row execute function public.touch_updated_at();

create table public.media_items (
  id uuid primary key default gen_random_uuid(),
  album_id uuid references public.media_albums(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  event_id uuid references public.events(id) on delete set null,
  kind text not null check (kind in ('photo', 'video')),
  title text not null,
  caption text not null default '',
  alt_text text not null default '',
  category text not null default 'Foundation',
  media_url text not null,
  thumbnail_url text,
  storage_paths text[] not null default '{}',
  sort_order integer not null default 0,
  featured boolean not null default false,
  published boolean not null default false,
  consent_status text not null default 'consent_pending' check (consent_status in ('no_people', 'consent_confirmed', 'consent_pending')),
  sensitive_subjects boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sensitive_media_requires_consent check (not (published and sensitive_subjects and consent_status <> 'consent_confirmed'))
);
grant select on public.media_items to anon, authenticated;
grant insert, update, delete on public.media_items to authenticated;
grant all on public.media_items to service_role;
alter table public.media_items enable row level security;
create policy "public read approved media" on public.media_items for select to anon using (
  published
  and consent_status in ('no_people', 'consent_confirmed')
  and (not sensitive_subjects or consent_status = 'consent_confirmed')
  and (album_id is null or exists (select 1 from public.media_albums a where a.id = album_id and a.published))
  and (project_id is null or exists (select 1 from public.projects p where p.id = project_id and p.published and not p.archived))
  and (event_id is null or exists (select 1 from public.events e where e.id = event_id and e.published and not e.archived))
);
create policy "read media" on public.media_items for select to authenticated using (
  (published and consent_status in ('no_people', 'consent_confirmed')) or (select public.is_staff((select auth.uid())))
);
create policy "staff insert media" on public.media_items for insert to authenticated with check ((select public.is_staff((select auth.uid()))));
create policy "staff update media" on public.media_items for update to authenticated using ((select public.is_staff((select auth.uid())))) with check ((select public.is_staff((select auth.uid()))));
create policy "staff delete media" on public.media_items for delete to authenticated using ((select public.is_staff((select auth.uid()))));
create index media_items_album_order_idx on public.media_items (album_id, sort_order, created_at desc);
create index media_items_project_id_idx on public.media_items (project_id);
create index media_items_event_id_idx on public.media_items (event_id);
create index media_items_public_order_idx on public.media_items (published, sort_order, created_at desc);
create trigger t_media_items before update on public.media_items for each row execute function public.touch_updated_at();

drop policy "anyone can submit" on public.messages;
revoke insert on public.messages from anon, authenticated;
