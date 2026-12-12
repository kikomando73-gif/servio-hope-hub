alter table public.programs
  add column objectives text not null default '',
  add column activities text not null default '',
  add column impact_metrics jsonb not null default '[]'::jsonb,
  add column gallery jsonb not null default '[]'::jsonb,
  add column calls_to_action jsonb not null default '[]'::jsonb,
  add column related_story_ids uuid[] not null default '{}';