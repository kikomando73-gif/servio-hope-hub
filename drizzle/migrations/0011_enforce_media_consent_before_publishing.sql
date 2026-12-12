alter table public.media_items
  add constraint public_media_requires_consent_review
  check (not published or consent_status <> 'consent_pending');