import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { MediaGrid } from "@/components/site/MediaGrid";
import { CardGridSkeleton, EmptyState, ErrorState, PageHero } from "@/components/site/ui";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_site/gallery/$slug")({
  head: () => ({
    meta: [
      { title: "Photo & Video Album — Servio Hope Foundation" },
      { name: "description", content: "View an approved Servio Hope Foundation photo and video album." },
      { property: "og:title", content: "Photo & Video Album — Servio Hope Foundation" },
      { property: "og:description", content: "View an approved foundation media album." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AlbumPage,
});

function AlbumPage() {
  const { slug } = Route.useParams();
  const query = useQuery({
    queryKey: ["gallery", "album", slug],
    queryFn: async () => {
      const { data: album, error } = await supabase.from("media_albums").select("*").eq("slug", slug).eq("published", true).maybeSingle();
      if (error) throw error;
      if (!album) return { album: null, media: [] };
      const { data: media, error: mediaError } = await supabase.from("media_items").select("*").eq("album_id", album.id).eq("published", true).order("sort_order").order("created_at", { ascending: false });
      if (mediaError) throw mediaError;
      return { album, media };
    },
  });

  if (query.isLoading) return <div className="container-site py-20"><CardGridSkeleton n={3} /></div>;
  if (query.isError) return <div className="container-site py-20"><ErrorState /></div>;
  if (!query.data?.album) return <div className="container-site py-20"><EmptyState title="Album not available" text="This album may be unpublished or the link may be incorrect." /><Button asChild variant="outline" className="mt-6"><Link to="/gallery"><ArrowLeft />Back to gallery</Link></Button></div>;

  const { album, media } = query.data;
  return (
    <>
      <PageHero eyebrow="Media album" title={album.title} intro={album.description || null} />
      <section className="container-site py-14 md:py-20">
        <Button asChild variant="outline" className="mb-8"><Link to="/gallery"><ArrowLeft />All media</Link></Button>
        <MediaGrid items={media} emptyTitle="This album is empty" emptyText="Published photographs and videos added to this album will appear here." />
      </section>
    </>
  );
}
