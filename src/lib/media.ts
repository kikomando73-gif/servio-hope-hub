import { z } from "zod";
import type { Tables } from "@/integrations/supabase/types";

export type MediaItem = Tables<"media_items">;
export type MediaAlbum = Tables<"media_albums">;

export const MEDIA_CATEGORIES = ["Foundation", "Programmes", "Projects", "Events", "Community"] as const;
export const CONSENT_STATUSES = ["no_people", "consent_confirmed", "consent_pending"] as const;

export const mediaDraftSchema = z.object({
  kind: z.enum(["photo", "video"]),
  title: z.string().trim().min(1, "Title is required").max(160),
  caption: z.string().trim().max(1000),
  alt_text: z.string().trim().max(300),
  category: z.string().trim().min(1, "Category is required").max(80),
  album_id: z.string().uuid().nullable(),
  project_id: z.string().uuid().nullable(),
  event_id: z.string().uuid().nullable(),
  sort_order: z.number().int().min(0).max(1_000_000),
  featured: z.boolean(),
  published: z.boolean(),
  consent_status: z.enum(CONSENT_STATUSES),
  sensitive_subjects: z.boolean(),
}).superRefine((value, context) => {
  if (value.published && value.consent_status === "consent_pending") {
    context.addIssue({ code: "custom", path: ["consent_status"], message: "Confirm consent or choose No identifiable people before publishing." });
  }
  if (value.published && value.sensitive_subjects && value.consent_status !== "consent_confirmed") {
    context.addIssue({ code: "custom", path: ["consent_status"], message: "Photos or videos of children or vulnerable people require confirmed consent." });
  }
  if (value.kind === "photo" && !value.alt_text) {
    context.addIssue({ code: "custom", path: ["alt_text"], message: "Add alternative text describing the photo." });
  }
});

export const albumDraftSchema = z.object({
  title: z.string().trim().min(1, "Album title is required").max(160),
  slug: z.string().trim().min(1, "Album link is required").max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens."),
  description: z.string().trim().max(2000),
  sort_order: z.number().int().min(0).max(1_000_000),
  published: z.boolean(),
});

export function consentAllowsPublishing(item: Pick<MediaItem, "consent_status" | "sensitive_subjects">): boolean {
  if (item.consent_status === "consent_pending") return false;
  return !item.sensitive_subjects || item.consent_status === "consent_confirmed";
}

export function moveMedia<T extends { id: string; sort_order: number }>(items: T[], id: string, direction: -1 | 1): T[] {
  const from = items.findIndex((item) => item.id === id);
  const to = from + direction;
  if (from < 0 || to < 0 || to >= items.length) return items;
  const next = [...items];
  const current = next[from];
  const target = next[to];
  if (!current || !target) return items;
  next[from] = target;
  next[to] = current;
  return next.map((item, index) => ({ ...item, sort_order: index }));
}

export function mediaForCollection(items: MediaItem[], collection: string): MediaItem[] {
  if (collection === "all") return items;
  const [kind, id] = collection.split(":");
  if (kind === "project") return items.filter((item) => item.project_id === id);
  if (kind === "event") return items.filter((item) => item.event_id === id);
  return items;
}
