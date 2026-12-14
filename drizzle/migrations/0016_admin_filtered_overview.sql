create or replace function public.admin_overview(_from date default null, _to date default null) returns jsonb language plpgsql stable security definer set search_path=public as $$
declare u uuid:=auth.uid(); f timestamptz; t timestamptz; result jsonb:='{}'; n bigint; x jsonb;
begin
 if u is null or not public.is_staff(u) then raise exception 'Dashboard access required'; end if;
 f:=coalesce(_from::timestamptz,'-infinity'::timestamptz); t:=coalesce((_to+1)::timestamptz,'infinity'::timestamptz);
 if _from is not null and _to is not null and _from>_to then raise exception 'Start date must not be after end date'; end if;
 if public.can_manage(u,'finance') then
 select coalesce(jsonb_agg(a),'[]') into x from (select currency,sum(amount) as total from public.donations where status='verified' and created_at>=f and created_at<t group by currency order by currency) a;
 result:=result||jsonb_build_object('donations',x);
 select coalesce(jsonb_agg(a),'[]') into x from (select to_char(created_at,'YYYY-MM') as "month",currency,sum(amount) as total from public.donations where status='verified' and created_at>=f and created_at<t group by 1,2 order by 1) a;
 result:=result||jsonb_build_object('donation_chart',x);
 else result:=result||jsonb_build_object('donations',null,'donation_chart',null); end if;
 if public.can_manage(u,'campaigns') then
 select count(*) into n from public.campaigns where published and (start_date is null or start_date<=current_date) and (end_date is null or end_date>=current_date) and created_at>=f and created_at<t;
 result:=result||jsonb_build_object('campaigns',n);
 else result:=result||jsonb_build_object('campaigns',null); end if;
 if public.can_manage(u,'programmes') then
 select count(*) into n from public.projects where not archived and status in ('ongoing','active') and created_at>=f and created_at<t;
 result:=result||jsonb_build_object('projects',n);
 select count(*) into n from public.events where not archived and status='scheduled' and event_date>=current_date and created_at>=f and created_at<t;
 result:=result||jsonb_build_object('events',n);
 else result:=result||jsonb_build_object('projects',null,'events',null); end if;
 if public.can_manage(u,'volunteers') then
 select count(*) into n from public.volunteer_applications where created_at>=f and created_at<t;
 result:=result||jsonb_build_object('volunteers',n);
 select count(*) into n from public.volunteer_applications where status in ('pending','under_review') and created_at>=f and created_at<t;
 result:=result||jsonb_build_object('pending_volunteers',n);
 else result:=result||jsonb_build_object('volunteers',null,'pending_volunteers',null); end if;
 if public.can_manage(u,'cases') then
 select count(*) into n from public.assistance_requests where not archived and status in ('new','under_review','info_requested') and created_at>=f and created_at<t;
 result:=result||jsonb_build_object('cases',n);
 else result:=result||jsonb_build_object('cases',null); end if;
 if public.can_manage(u,'content') then
 select count(*) into n from public.posts where published and status in ('published','scheduled') and published_at<=now() and created_at>=f and created_at<t;
 result:=result||jsonb_build_object('articles',n);
 select count(*) into n from public.messages where created_at>=f and created_at<t;
 result:=result||jsonb_build_object('messages',n);
 select count(*) into n from public.messages where not is_read and created_at>=f and created_at<t;
 result:=result||jsonb_build_object('unread_messages',n);
 else result:=result||jsonb_build_object('articles',null,'messages',null,'unread_messages',null); end if;
 select coalesce(jsonb_agg(a),'[]') into x from (select id,created_at,actor_email,action,entity,entity_id,summary from public.audit_logs where (public.has_role(u,'admin') or actor_id=u) and created_at>=f and created_at<t order by created_at desc limit 15) a;
 return result||jsonb_build_object('activity',x);
end $$;
revoke execute on function public.admin_overview(date,date) from public,anon;
grant execute on function public.admin_overview(date,date) to authenticated;