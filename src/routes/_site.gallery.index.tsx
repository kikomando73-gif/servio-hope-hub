import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Album, ArrowRight, Images, Play } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { mediaForCollection } from "@/lib/media";
import { MediaGrid } from "@/components/site/MediaGrid";
import { CardGridSkeleton, EmptyState, ErrorState, PageHero } from "@/components/site/ui";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/gallery/")({
  head: () => ({
    meta: [
      { title: "Media Gallery — Servio Hope Foundation" },
      { name: "description", content: "Explore approved photographs, videos and albums from Servio Hope Foundation programmes, projects and events." },
      { property: "og:title", content: "Media Gallery — Servio Hope Foundation" },
      { property: "og:description", content: "Photographs, videos and albums documenting the foundation's work." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GalleryPage,
});

type Filter = "all" | "photo" | "video" | "albums";

function GalleryPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const [category, setCategory] = useState("All");
  const [collection, setCollection] = useState("all");
  const query = useQuery({
    queryKey: ["gallery", "public"],
    queryFn: async () => {
      const [media, albums, projects, events] = await Promise.all([
        supabase.from("media_items").select("*").eq("published", true).order("sort_order").order("created_at", { ascending: false }),
        supabase.from("media_albums").select("*").eq("published", true).order("sort_order").order("title"),
        supabase.from("projects").select("id,title").eq("published", true).eq("archived", false).order("title"),
        supabase.from("events").select("id,title").eq("published", true).eq("archived", false).order("event_date", { ascending: false }),
      ]);
      const error = media.error || albums.error || projects.error || events.error;
      if (error) throw error;
      return { media: media.data, albums: albums.data, projects: projects.data, events: events.data };
    },
  });

  const data = query.data;
  const categories = ["All", ...new Set((data?.media ?? []).map((item) => item.category))];
  let visible = mediaForCollection(data?.media ?? [], collection);
  if (filter === "photo" || filter === "video") visible = visible.filter((item) => item.kind === filter);
  if (category !== "All") visible = visible.filter((item) => item.category === category);

  return (
    <>
      <PageHero eyebrow="Our work in pictures" title="Media gallery" intro="Photographs, videos and albums from our programmes, projects and events — shared with care for the people in them." />
      <section className="container-site py-14 md:py-20">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Media type">
          {([
            ["all", "All media", Images],
            ["photo", "Photographs", Images],
            ["video", "Videos", Play],
            ["albums", "Albums", Album],
          ] as const).map(([value, label, Icon]) => (
            <Button key={value} type="button" variant={filter === value ? "default" : "outline"} aria-pressed={filter === value} onClick={() => setFilter(value)}><Icon />{label}</Button>
          ))}
        </div>

        {query.isLoading ? <div className="mt-10"><CardGridSkeleton n={6} /></div> : query.isError ? <div className="mt-10"><ErrorState /></div> : data && (
          <>
            {filter !== "albums" && (
              <div className="mt-8 grid gap-5 rounded-2xl bg-soft p-5 lg:grid-cols-[1fr_260px] lg:items-end">
                <div>
                  <p className="mb-3 text-sm font-semibold text-navy">Category</p>
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
                    {categories.map((value) => <button key={value} type="button" aria-pressed={category === value} onClick={() => setCategory(value)} className={cn("rounded-full border bg-card px-4 py-2 text-sm font-semibold text-navy", category === value && "border-emerald bg-emerald text-secondary-foreground")}>{value}</button>)}
                  </div>
                </div>
                <div>
                  <label htmlFor="gallery-collection" className="mb-3 block text-sm font-semibold text-navy">Project or event gallery</label>
                  <select id="gallery-collection" value={collection} onChange={(event) => setCollection(event.target.value)} className="h-10 w-full rounded-md border bg-card px-3 text-sm text-navy">
                    <option value="all">All projects and events</option>
                    {data.projects.length > 0 && <optgroup label="Projects">{data.projects.map((project) => <option key={project.id} value={`project:${project.id}`}>{project.title}</option>)}</optgroup>}
                    {data.events.length > 0 && <optgroup label="Events">{data.events.map((event) => <option key={event.id} value={`event:${event.id}`}>{event.title}</option>)}</optgroup>}
                  </select>
                </div>
              </div>
            )}

            {filter === "albums" ? (
              <div className="mt-10">
                {data.albums.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{data.albums.map((album) => {
                  const albumMedia = data.media.filter((item) => item.album_id === album.id);
                  const cover = albumMedia.find((item) => item.featured) ?? albumMedia[0];
                  return <Link key={album.id} to="/gallery/$slug" params={{ slug: album.slug }} className="group overflow-hidden rounded-2xl border bg-card shadow-soft transition-shadow hover:shadow-lift">
                    <div className="relative aspect-[4/3] bg-soft">
                      {cover ? (cover.kind === "photo" || cover.thumbnail_url ? <img src={cover.thumbnail_url || cover.media_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /> : <video src={cover.media_url} preload="metadata" muted className="h-full w-full object-cover" />) : <div className="flex h-full items-center justify-center"><Album className="size-12 text-emerald" /></div>}
                      <span className="absolute bottom-4 left-4 rounded-full bg-background/95 px-3 py-1 text-xs font-bold text-navy">{albumMedia.length} {albumMedia.length === 1 ? "item" : "items"}</span>
                    </div>
                    <div className="p-6"><h2 className="text-xl font-bold text-navy">{album.title}</h2>{album.description && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{album.description}</p>}<span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald">Open album <ArrowRight className="size-4" /></span></div>
                  </Link>;
                })}</div> : <EmptyState title="No albums published yet" text="New photo and video albums will appear here after staff publish them." />}
              </div>
            ) : <div className="mt-10"><MediaGrid items={visible} emptyTitle="No matching media" emptyText="Try another media type, category or collection." /></div>}
          </>
        )}
      </section>
    </>
  );
}
