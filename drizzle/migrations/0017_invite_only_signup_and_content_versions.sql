create or replace function public.require_staff_invitation_on_signup() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if not exists (select 1 from public.admin_invitations where email=lower(new.email) and used_at is null and not revoked and expires_at>now() and token_hash=encode(sha256(convert_to(coalesce(new.raw_user_meta_data ->> 'invitation_token',''),'UTF8')),'hex')) then raise exception 'An active staff invitation is required to create an account'; end if;
 return new;
end $$;
create trigger staff_invitation_required before insert on auth.users for each row execute function public.require_staff_invitation_on_signup();
revoke execute on function public.require_staff_invitation_on_signup() from public,anon,authenticated;
create table public.content_revisions (id uuid primary key default gen_random_uuid(),entity text not null,record_id uuid not null,area text not null,content jsonb not null,created_by uuid,created_at timestamptz not null default now());
create index content_revisions_record_idx on public.content_revisions(entity,record_id,created_at desc);
alter table public.content_revisions enable row level security;
grant select on public.content_revisions to authenticated;
grant all on public.content_revisions to service_role;
create policy "read permitted revisions" on public.content_revisions for select to authenticated using (public.can_manage((select auth.uid()),area));
create or replace function public.save_content_revision() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if to_jsonb(old) is distinct from to_jsonb(new) then insert into public.content_revisions(entity,record_id,area,content,created_by) values(tg_table_name,old.id,tg_argv[0],to_jsonb(old),auth.uid()); end if;
 return new;
end $$;
revoke execute on function public.save_content_revision() from public,anon,authenticated;
do $$ declare r record; begin
for r in select * from (values ('programs','programmes'),('projects','programmes'),('events','programmes'),('posts','content'),('campaigns','campaigns'),('about_sections','content'),('team_members','content'),('partners','content'),('reports_publications','content')) t(n,a) loop
 execute format('create trigger save_revision before update on public.%I for each row execute function public.save_content_revision(%L)',r.n,r.a);
 execute format('alter table public.%I add column if not exists seo_title text not null default '''', add column if not exists seo_description text not null default ''''',r.n);
end loop; end $$;
create or replace function public.restore_content_revision(_id uuid) returns void language plpgsql security definer set search_path=public as $$
declare r public.content_revisions; cols text;
begin
 select * into r from public.content_revisions where id=_id;
 if not found or not public.can_manage(auth.uid(),r.area) then raise exception 'Not allowed'; end if;
 if r.entity not in ('programs','projects','events','posts','campaigns','about_sections','team_members','partners','reports_publications') then raise exception 'Unsupported content'; end if;
 select string_agg(format('%I',column_name),',') into cols from information_schema.columns where table_schema='public' and table_name=r.entity and column_name not in ('id','created_at','updated_at');
 execute format('update public.%1$I set (%2$s)=(select %2$s from jsonb_populate_record(null::public.%1$I,$1)) where id=$2',r.entity,cols) using r.content,r.record_id;
end $$;
revoke execute on function public.restore_content_revision(uuid) from public,anon;
grant execute on function public.restore_content_revision(uuid) to authenticated;