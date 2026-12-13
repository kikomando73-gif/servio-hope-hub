alter policy "public read published" on public.posts to authenticated;
create policy "anon published articles" on public.posts for select to anon using (published and status in ('published','scheduled') and published_at is not null and published_at <= now());
alter policy "public read published" on public.programs to authenticated;
create policy "anon published programmes" on public.programs for select to anon using (published);
alter policy "public read published" on public.projects to authenticated;
create policy "anon published projects" on public.projects for select to anon using (published and not archived);
alter policy "published or admin read" on public.about_sections to authenticated using (published or (select public.can_manage((select auth.uid()), 'content')));
create policy "anon published about" on public.about_sections for select to anon using (published);
alter policy "published or admin read" on public.team_members to authenticated using (published or (select public.can_manage((select auth.uid()), 'content')));
create policy "anon published team" on public.team_members for select to anon using (published);
do $$ declare t text; p record; begin
  foreach t in array array['about_sections','team_members','partners'] loop
    for p in select * from pg_policies where schemaname='public' and tablename=t and cmd <> 'SELECT' loop
      if p.cmd='INSERT' then
        execute format('alter policy %I on public.%I with check ((select public.can_manage((select auth.uid()), ''content'')))', p.policyname,t);
      elsif p.cmd='UPDATE' then
        execute format('alter policy %I on public.%I using ((select public.can_manage((select auth.uid()), ''content''))) with check ((select public.can_manage((select auth.uid()), ''content'')))', p.policyname,t);
      else
        execute format('alter policy %I on public.%I using ((select public.can_manage((select auth.uid()), ''content'')))', p.policyname,t);
      end if;
    end loop;
  end loop;
end $$;
alter policy "read partners" on public.partners using (published or (select public.can_manage((select auth.uid()), 'content')));
create or replace function public.can_use_media(_user_id uuid) returns boolean language sql stable security definer set search_path=public as $$
select public.can_manage(_user_id,'content') or public.can_manage(_user_id,'programmes') $$;
revoke execute on function public.can_use_media(uuid) from public, anon;
grant execute on function public.can_use_media(uuid) to authenticated, service_role;
alter policy "staff read media" on storage.objects using (bucket_id='media' and (select public.can_use_media((select auth.uid()))));
alter policy "staff upload media" on storage.objects with check (bucket_id='media' and (select public.can_use_media((select auth.uid()))));
alter policy "staff update media" on storage.objects using (bucket_id='media' and (select public.can_use_media((select auth.uid())))) with check (bucket_id='media' and (select public.can_use_media((select auth.uid()))));
alter policy "staff delete media" on storage.objects using (bucket_id='media' and (select public.can_use_media((select auth.uid()))));
create or replace function public.protect_last_super_admin() returns trigger language plpgsql security definer set search_path=public as $$
begin
  perform pg_advisory_xact_lock(714001);
  if old.role='admin' and (tg_op='DELETE' or new.role <> 'admin') and (select count(*) from public.user_roles where role='admin') <= 1 then
    raise exception 'At least one Super Admin must remain';
  end if;
  return coalesce(new,old);
end $$;
create trigger keep_super_admin before delete or update on public.user_roles for each row execute function public.protect_last_super_admin();
revoke insert,update,delete on public.user_roles from authenticated;