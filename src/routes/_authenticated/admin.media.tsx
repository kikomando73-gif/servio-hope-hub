import { createFileRoute } from "@tanstack/react-router";
import { MediaManager } from "@/components/admin/MediaManager";

export const Route = createFileRoute("/_authenticated/admin/media")({
  head: () => ({
    meta: [
      { title: "Media Gallery — Servio Hope Foundation" },
      { name: "description", content: "Manage foundation photos, videos, albums, visibility and consent." },
      { property: "og:title", content: "Media Gallery — Servio Hope Foundation" },
      { property: "og:description", content: "Manage foundation media and albums." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MediaManager,
});
