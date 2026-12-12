drop policy "read media" on public.media_items;
create policy "read media" on public.media_items for select to authenticated using (
  (select public.is_staff((select auth.uid())))
  or (
    published
    and consent_status in ('no_people', 'consent_confirmed')
    and (not sensitive_subjects or consent_status = 'consent_confirmed')
    and (album_id is null or exists (select 1 from public.media_albums a where a.id = album_id and a.published))
    and (project_id is null or exists (select 1 from public.projects p where p.id = project_id and p.published and not p.archived))
    and (event_id is null or exists (select 1 from public.events e where e.id = event_id and e.published and not e.archived))
  )
);