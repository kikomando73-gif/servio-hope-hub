alter table public.page_documents add column published_title text, add column published_seo_title text, add column published_seo_description text, add column published_og_image_url text;
create or replace function public.capture_published_page_metadata() returns trigger language plpgsql set search_path=public as $$
begin
 if new.status='published' and (new.published is distinct from old.published or new.published_at is distinct from old.published_at or old.status <> 'published') then
 new.published_title:=new.title; new.published_seo_title:=new.seo_title; new.published_seo_description:=new.seo_description; new.published_og_image_url:=new.og_image_url;
 else new.published_title:=old.published_title;new.published_seo_title:=old.published_seo_title;new.published_seo_description:=old.published_seo_description;new.published_og_image_url:=old.published_og_image_url;
 end if;return new;
end $$;
create trigger capture_page_metadata before update on public.page_documents for each row execute function public.capture_published_page_metadata();
create or replace function public.get_published_page(_slug text) returns jsonb language sql stable security definer set search_path=public as $$
 select jsonb_build_object('slug',slug,'title',published_title,'content',published,'seo_title',published_seo_title,'seo_description',published_seo_description,'og_image_url',published_og_image_url,'published_at',published_at) from public.page_documents where slug=_slug and status='published' and published is not null
$$;
create or replace function public.list_published_pages() returns table(slug text,title text) language sql stable security definer set search_path=public as $$ select slug,published_title from public.page_documents where status='published' and published is not null and slug<>'home' order by published_title $$;
revoke execute on function public.get_published_page(text) from public;
revoke execute on function public.list_published_pages() from public;
grant execute on function public.get_published_page(text),public.list_published_pages() to anon,authenticated;
create or replace function public.validate_navigation_item() returns trigger language plpgsql set search_path=public as $$
begin
 if position(chr(92) in new.href)>0 or new.href ~ '^/(admin|auth|accept-invite|reset-password)(/|\?|$)' then raise exception 'Unsafe or administrative menu link'; end if;
 if new.parent_id is not null then
 if new.parent_id=new.id then raise exception 'A menu cannot be its own parent'; end if;
 if not exists(select 1 from public.nav_items p where p.id=new.parent_id and p.location=new.location and p.parent_id is null) then raise exception 'Dropdown parent must be a top-level menu in the same location'; end if;
 if exists(select 1 from public.nav_items where parent_id=new.id) then raise exception 'A menu with children cannot be a dropdown item'; end if;
 end if; return new;
end $$;
create trigger validate_menu before insert or update on public.nav_items for each row execute function public.validate_navigation_item();
create or replace function public.log_admin_event(_action text,_entity text,_entity_id text default null) returns void language plpgsql security definer set search_path=public as $$
begin
 if auth.uid() is null or not public.is_staff(auth.uid()) then return;end if;
 if _action not in ('login','case_viewed','export','mfa_enabled') then raise exception 'Unsupported audit action';end if;
 if _action='case_viewed' and not public.can_manage(auth.uid(),'cases') then raise exception 'Case access required';end if;
 insert into public.audit_logs(actor_id,actor_email,action,entity,entity_id) values(auth.uid(),auth.jwt()->>'email',_action,left(coalesce(_entity,''),60),left(_entity_id,80));
end $$;