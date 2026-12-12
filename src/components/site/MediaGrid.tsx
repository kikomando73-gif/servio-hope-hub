import { useState } from "react";
import { Play, Star } from "lucide-react";
import type { MediaItem } from "@/lib/media";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/site/ui";

export function MediaGrid({ items, emptyTitle = "No media yet", emptyText = "Approved photographs and videos will appear here." }: { items: MediaItem[]; emptyTitle?: string; emptyText?: string }) {
  const [selected, setSelected] = useState<MediaItem | null>(null);
  if (!items.length) return <EmptyState title={emptyTitle} text={emptyText} />;

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <figure key={item.id} className={cn("group", item.featured && "sm:col-span-2")}>
            <button
              type="button"
              onClick={() => setSelected(item)}
              className="relative block w-full overflow-hidden rounded-2xl border bg-soft text-left shadow-soft transition-shadow hover:shadow-lift"
              aria-label={`${item.kind === "video" ? "Play video" : "View photo"}: ${item.title}`}
            >
              <div className={cn("relative aspect-[4/3] overflow-hidden", item.featured && "sm:aspect-[2/1]")}>
                {item.kind === "photo" || item.thumbnail_url ? (
                  <img
                    src={item.thumbnail_url || item.media_url}
                    alt={item.alt_text || item.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <video src={item.media_url} preload="metadata" muted playsInline className="h-full w-full object-cover" aria-hidden />
                )}
                {item.kind === "video" && (
                  <span className="absolute inset-0 flex items-center justify-center bg-ink/20">
                    <span className="flex size-14 items-center justify-center rounded-full bg-background/95 text-emerald shadow-lift"><Play className="ml-1 size-6 fill-current" /></span>
                  </span>
                )}
                <span className="absolute left-4 top-4 rounded-full bg-background/95 px-3 py-1 text-xs font-bold text-navy shadow-soft">{item.category}</span>
                {item.featured && <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-gold px-3 py-1 text-xs font-bold text-ink"><Star className="size-3 fill-current" /> Featured</span>}
              </div>
            </button>
            <figcaption className="px-1 pt-4">
              <h3 className="font-display text-lg font-bold text-navy">{item.title}</h3>
              {item.caption && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.caption}</p>}
            </figcaption>
          </figure>
        ))}
      </div>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-5xl p-4 sm:p-6">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.title}</DialogTitle>
                {selected.caption && <DialogDescription>{selected.caption}</DialogDescription>}
              </DialogHeader>
              {selected.kind === "photo" ? (
                <img src={selected.media_url} alt={selected.alt_text || selected.title} className="max-h-[72vh] w-full rounded-lg object-contain" />
              ) : (
                <video src={selected.media_url} poster={selected.thumbnail_url ?? undefined} controls playsInline preload="metadata" className="max-h-[72vh] w-full rounded-lg bg-ink">
                  Your browser does not support this video.
                </video>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
