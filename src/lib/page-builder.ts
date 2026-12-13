import { z } from "zod";
import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { validNavigationUrl } from "./admin-permissions";
export const SECTION_TYPES = ["hero", "text", "projects", "campaigns", "programmes", "news", "impact", "testimonials", "partners", "call_to_action"] as const;
export const sectionSchema = z.object({
  id: z.string().min(1), type: z.enum(SECTION_TYPES), heading: z.string().max(200).default(""),
  description: z.string().max(6000).default(""), visible: z.boolean().default(true),
  image: z.string().default(""), image_alt: z.string().max(300).default(""),
  background: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#ffffff"),
  button_label: z.string().max(80).default(""), button_url: z.string().default(""),
  selected_ids: z.array(z.string()).default([]),
  items: z.array(z.object({ heading: z.string(), description: z.string(), image: z.string().default(""), image_alt: z.string().default("") })).default([]),
});
export type PageSection = z.infer<typeof sectionSchema>;
export const pageSchema = z.object({ sections: z.array(sectionSchema).max(60) });
export type PageContent = z.infer<typeof pageSchema>;
export function parsePage(v: unknown): PageContent { const r = pageSchema.safeParse(v); return r.success ? r.data : { sections: [] }; }
export function validatePage(content: PageContent) {
  pageSchema.parse(content);
  for (const s of content.sections) {
    if (s.button_url && !validNavigationUrl(s.button_url, !s.button_url.startsWith("/"))) throw new Error("Use a safe internal path or web link for buttons.");
    for (const url of [s.image, ...s.items.map(i => i.image)]) if (url && !/^https:\/\//.test(url) && !/^\/[^/]/.test(url)) throw new Error("Images must use a secure URL.");
  }
}
export const publishedPageQuery = (slug: string) => queryOptions({
  queryKey: ["published-page", slug], queryFn: async () => {
    const { data, error } = await supabase.rpc("get_published_page", { _slug: slug }); if (error) throw error;
    return data as null | { slug: string; title: string; content: unknown; seo_title: string; seo_description: string; og_image_url: string | null };
  },
});
export function newSection(type: PageSection["type"]): PageSection {
  return { id: crypto.randomUUID(), type, heading: "", description: "", visible: true, image: "", image_alt: "", background: "#ffffff", button_label: "", button_url: "", selected_ids: [], items: [] };
}
