import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Album, ArrowDown, ArrowUp, Eye, EyeOff, Loader2, Pencil, Play, Plus, Star, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { albumDraftSchema, CONSENT_STATUSES, MEDIA_CATEGORIES, mediaDraftSchema, moveMedia, type MediaAlbum, type MediaItem } from "@/lib/media";
import { uploadGalleryMedia, type UploadedGalleryMedia } from "@/lib/media-upload";
import { slugify } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

const selectClass = "h-9 w-full rounded-md border bg-background px-3 text-sm";
type MediaDraft = z.infer<typeof mediaDraftSchema>;
type AlbumDraft = z.infer<typeof albumDraftSchema>;

const emptyMedia: MediaDraft = {
  kind: "photo", title: "", caption: "", alt_text: "", category: "Foundation", album_id: null,
  project_id: null, event_id: null, sort_order: 0, featured: false, published: false,
  consent_status: "consent_pending", sensitive_subjects: false,
};
const emptyAlbum: AlbumDraft = { title: "", slug: "", description: "", sort_order: 0, published: false };

function draftFromMedia(item: MediaItem): MediaDraft {
  return {
    kind: item.kind as MediaDraft["kind"], title: item.title, caption: item.caption, alt_text: item.alt_text,
    category: item.category, album_id: item.album_id, project_id: item.project_id, event_id: item.event_id,
    sort_order: item.sort_order, featured: item.featured, published: item.published,
    consent_status: item.consent_status as MediaDraft["consent_status"], sensitive_subjects: item.sensitive_subjects,
  };
}

export function MediaManager() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<"media" | "albums">("media");
  const [editing, setEditing] = useState<MediaItem | null>(null);
  const [mediaDraft, setMediaDraft] = useState<MediaDraft>(emptyMedia);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [editingAlbum, setEditingAlbum] = useState<MediaAlbum | null>(null);
  const [albumDraft, setAlbumDraft] = useState<AlbumDraft>(emptyAlbum);
  const [albumOpen, setAlbumOpen] = useState(false);

  const mediaQuery = useQuery({
    queryKey: ["admin", "media"],
    queryFn: async () => {
      const { data, error } = await supabase.from("media_items").select("*").order("sort_order").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const albumsQuery = useQuery({
    queryKey: ["admin", "media-albums"],
    queryFn: async () => {
      const { data, error } = await supabase.from("media_albums").select("*").order("sort_order").order("title");
      if (error) throw error;
      return data;
    },
  });
  const linksQuery = useQuery({
    queryKey: ["admin", "media-links"],
    queryFn: async () => {
      const [projects, events] = await Promise.all([
        supabase.from("projects").select("id,title,archived").order("title"),
        supabase.from("events").select("id,title,archived").order("event_date", { ascending: false }),
      ]);
      if (projects.error || events.error) throw projects.error || events.error;
      return { projects: projects.data, events: events.data };
    },
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["admin", "media"] });
    qc.invalidateQueries({ queryKey: ["gallery"] });
  };
  const openMedia = (item?: MediaItem) => {
    setEditing(item ?? null);
    setMediaDraft(item ? draftFromMedia(item) : { ...emptyMedia, sort_order: mediaQuery.data?.length ?? 0 });
    setFile(null);
    setPosterFile(null);
    setMediaOpen(true);
  };
  const saveMedia = useMutation({
    mutationFn: async () => {
      const parsed = mediaDraftSchema.parse(mediaDraft);
      let uploaded: UploadedGalleryMedia | null = null;
      try {
        if (!editing) {
          if (!file) throw new Error("Choose a photo or video to upload.");
          uploaded = await uploadGalleryMedia(file, posterFile ?? undefined);
        }
        if (editing) {
          const payload = {
            ...parsed,
            ...(uploaded ? { media_url: uploaded.mediaUrl, thumbnail_url: uploaded.thumbnailUrl, storage_paths: uploaded.storagePaths } : {}),
          };
          const { error } = await supabase.from("media_items").update(payload).eq("id", editing.id);
          if (error) throw error;
        } else {
          if (!uploaded) throw new Error("The media upload did not complete.");
          const { error } = await supabase.from("media_items").insert({
            ...parsed,
            media_url: uploaded.mediaUrl,
            thumbnail_url: uploaded.thumbnailUrl,
            storage_paths: uploaded.storagePaths,
          });
          if (error) throw error;
        }
      } catch (error) {
        if (uploaded) await supabase.storage.from("media").remove(uploaded.storagePaths);
        throw error;
      }
    },
    onSuccess: () => { toast.success(editing ? "Media updated" : "Media uploaded"); setMediaOpen(false); invalidate(); },
    onError: (error: Error) => toast.error(error.message),
  });
  const updateMedia = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<MediaItem> }) => {
      if (patch.published === true) {
        const item = mediaQuery.data?.find((entry) => entry.id === id);
        if (item) mediaDraftSchema.parse({ ...draftFromMedia(item), published: true });
      }
      const { error } = await supabase.from("media_items").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
    onError: (error: Error) => toast.error(error.message),
  });
  const deleteMedia = useMutation({
    mutationFn: async (item: MediaItem) => {
      const { error } = await supabase.from("media_items").delete().eq("id", item.id);
      if (error) throw error;
      if (item.storage_paths.length) {
        const { error: storageError } = await supabase.storage.from("media").remove(item.storage_paths);
        if (storageError) throw new Error(`Media removed from the gallery, but its stored files could not be deleted: ${storageError.message}`);
      }
    },
    onSuccess: () => { toast.success("Media deleted"); invalidate(); },
    onError: (error: Error) => { toast.error(error.message); invalidate(); },
  });
  const reorder = useMutation({
    mutationFn: async ({ id, direction }: { id: string; direction: -1 | 1 }) => {
      const original = mediaQuery.data ?? [];
      const next = moveMedia(original, id, direction);
      const changed = next.filter((item) => original.find((entry) => entry.id === item.id)?.sort_order !== item.sort_order);
      const results = await Promise.all(changed.map((item) => supabase.from("media_items").update({ sort_order: item.sort_order }).eq("id", item.id)));
      const failure = results.find((result) => result.error);
      if (failure?.error) throw failure.error;
    },
    onSuccess: invalidate,
    onError: (error: Error) => toast.error(error.message),
  });

  const openAlbum = (album?: MediaAlbum) => {
    setEditingAlbum(album ?? null);
    setAlbumDraft(album ? { title: album.title, slug: album.slug, description: album.description, sort_order: album.sort_order, published: album.published } : { ...emptyAlbum, sort_order: albumsQuery.data?.length ?? 0 });
    setAlbumOpen(true);
  };
  const saveAlbum = useMutation({
    mutationFn: async () => {
      const parsed = albumDraftSchema.parse(albumDraft);
      const result = editingAlbum
        ? await supabase.from("media_albums").update(parsed).eq("id", editingAlbum.id)
        : await supabase.from("media_albums").insert(parsed);
      if (result.error) throw new Error(result.error.code === "23505" ? "That album link is already in use." : result.error.message);
    },
    onSuccess: () => {
      toast.success(editingAlbum ? "Album updated" : "Album created");
      setAlbumOpen(false);
      qc.invalidateQueries({ queryKey: ["admin", "media-albums"] });
      qc.invalidateQueries({ queryKey: ["gallery"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const deleteAlbum = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("media_albums").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Album deleted; its media remains in the library");
      qc.invalidateQueries({ queryKey: ["admin", "media-albums"] });
      invalidate();
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const updateAlbum = useMutation({
    mutationFn: async ({ id, published }: { id: string; published: boolean }) => {
      const { error } = await supabase.from("media_albums").update({ published }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "media-albums"] });
      qc.invalidateQueries({ queryKey: ["gallery"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const items = mediaQuery.data ?? [];
  const albums = albumsQuery.data ?? [];

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><h1 className="text-3xl font-extrabold text-navy">Media gallery</h1><p className="mt-1 text-muted-foreground">Upload, organize and publish approved photos and videos.</p></div>
        <Button onClick={() => tab === "media" ? openMedia() : openAlbum()}>{tab === "media" ? <Upload /> : <Plus />}{tab === "media" ? "Upload media" : "Create album"}</Button>
      </div>
      <div className="mt-6 flex gap-2 border-b pb-3" role="tablist" aria-label="Media management">
        <Button variant={tab === "media" ? "default" : "ghost"} role="tab" aria-selected={tab === "media"} onClick={() => setTab("media")}>Media library</Button>
        <Button variant={tab === "albums" ? "default" : "ghost"} role="tab" aria-selected={tab === "albums"} onClick={() => setTab("albums")}><Album />Albums</Button>
      </div>
      <p className="mt-5 rounded-xl bg-soft p-4 text-sm leading-relaxed text-muted-foreground">Only publish media after consent is confirmed. Children and vulnerable beneficiaries always require confirmed consent. Draft and pending-consent items never appear publicly.</p>

      {tab === "media" ? (
        <div className="mt-6 overflow-hidden rounded-2xl border bg-card">
          {mediaQuery.isLoading ? <div className="space-y-3 p-6">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20" />)}</div> : !items.length ? <p className="p-12 text-center text-muted-foreground">No media uploaded yet. Upload the first approved photo or video.</p> : (
            <ul className="divide-y">
              {items.map((item, index) => {
                const album = albums.find((entry) => entry.id === item.album_id);
                return <li key={item.id} className="grid gap-4 p-4 md:grid-cols-[112px_1fr_auto] md:items-center">
                  <div className="relative h-24 w-full overflow-hidden rounded-lg bg-soft md:w-28">
                    {item.kind === "photo" || item.thumbnail_url ? <img src={item.thumbnail_url || item.media_url} alt="" className="h-full w-full object-cover" /> : <video src={item.media_url} preload="metadata" muted className="h-full w-full object-cover" />}
                    {item.kind === "video" && <Play className="absolute inset-0 m-auto size-7 text-primary-foreground" />}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2"><h2 className="font-bold text-navy">{item.title}</h2>{item.featured && <Star className="size-4 fill-gold text-gold" />}<span className="rounded-full bg-soft px-2 py-0.5 text-xs">{item.kind}</span><span className={`rounded-full px-2 py-0.5 text-xs ${item.published ? "bg-emerald/10 text-emerald" : "bg-muted text-muted-foreground"}`}>{item.published ? "Public" : "Hidden"}</span></div>
                    <p className="mt-1 truncate text-sm text-muted-foreground">{item.caption || "No caption"}</p>
                    <p className="mt-2 text-xs text-muted-foreground">{item.category}{album ? ` · ${album.title}` : ""} · {item.consent_status === "consent_confirmed" ? "Consent confirmed" : item.consent_status === "no_people" ? "No identifiable people" : "Consent pending"}{item.sensitive_subjects ? " · Sensitive subjects" : ""}</p>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    <Button variant="ghost" size="icon" title="Move up" aria-label={`Move ${item.title} up`} disabled={index === 0 || reorder.isPending} onClick={() => reorder.mutate({ id: item.id, direction: -1 })}><ArrowUp /></Button>
                    <Button variant="ghost" size="icon" title="Move down" aria-label={`Move ${item.title} down`} disabled={index === items.length - 1 || reorder.isPending} onClick={() => reorder.mutate({ id: item.id, direction: 1 })}><ArrowDown /></Button>
                    <Button variant="ghost" size="icon" title={item.featured ? "Remove featured status" : "Set featured"} aria-label={item.featured ? `Remove ${item.title} from featured` : `Feature ${item.title}`} onClick={() => updateMedia.mutate({ id: item.id, patch: { featured: !item.featured } })}><Star className={item.featured ? "fill-gold text-gold" : ""} /></Button>
                    <Button variant="ghost" size="icon" title={item.published ? "Hide from public" : "Publish"} aria-label={item.published ? `Hide ${item.title}` : `Publish ${item.title}`} onClick={() => updateMedia.mutate({ id: item.id, patch: { published: !item.published } })}>{item.published ? <EyeOff /> : <Eye />}</Button>
                    <Button variant="ghost" size="icon" title="Edit" aria-label={`Edit ${item.title}`} onClick={() => openMedia(item)}><Pencil /></Button>
                    <Button variant="ghost" size="icon" title="Delete" aria-label={`Delete ${item.title}`} onClick={() => confirm("Delete this media and its stored files?") && deleteMedia.mutate(item)}><Trash2 className="text-destructive" /></Button>
                  </div>
                </li>;
              })}
            </ul>
          )}
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {albumsQuery.isLoading ? [0, 1, 2].map((i) => <Skeleton key={i} className="h-56" />) : !albums.length ? <p className="col-span-full rounded-2xl border border-dashed p-12 text-center text-muted-foreground">No albums yet. Create one to group project or event media.</p> : albums.map((album) => {
            const albumItems = items.filter((item) => item.album_id === album.id);
            const cover = albumItems.find((item) => item.featured) ?? albumItems[0];
            return <article key={album.id} className="overflow-hidden rounded-2xl border bg-card">
              <div className="flex h-32 items-center justify-center bg-soft">{cover ? (cover.kind === "photo" || cover.thumbnail_url ? <img src={cover.thumbnail_url || cover.media_url} alt="" className="h-full w-full object-cover" /> : <video src={cover.media_url} preload="metadata" muted className="h-full w-full object-cover" />) : <Album className="size-10 text-emerald" />}</div>
              <div className="p-5"><div className="flex items-start justify-between gap-3"><div><h2 className="font-bold text-navy">{album.title}</h2><p className="mt-1 text-xs text-muted-foreground">{albumItems.length} items · {album.published ? "Public" : "Hidden"}</p></div><span className={`size-2 rounded-full ${album.published ? "bg-emerald" : "bg-muted-foreground"}`} /></div>
                <div className="mt-4 flex gap-2"><Button size="sm" variant="outline" onClick={() => openAlbum(album)}><Pencil />Edit</Button><Button size="sm" variant="ghost" onClick={() => updateAlbum.mutate({ id: album.id, published: !album.published })}>{album.published ? <EyeOff /> : <Eye />}{album.published ? "Hide" : "Publish"}</Button><Button size="sm" variant="ghost" aria-label={`Delete ${album.title}`} onClick={() => confirm("Delete this album? Its media will remain in the library.") && deleteAlbum.mutate(album.id)}><Trash2 className="text-destructive" /></Button></div>
              </div>
            </article>;
          })}
        </div>
      )}

      <Dialog open={mediaOpen} onOpenChange={setMediaOpen}>
        <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? "Edit media" : "Upload media"}</DialogTitle><DialogDescription>Add a photo or video, its public details and its consent status.</DialogDescription></DialogHeader>
          <form className="grid gap-5" onSubmit={(event) => { event.preventDefault(); saveMedia.mutate(); }}>
            {!editing && <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="media-kind">Media type</Label><select id="media-kind" className={selectClass} value={mediaDraft.kind} onChange={(event) => { setMediaDraft({ ...mediaDraft, kind: event.target.value as MediaDraft["kind"] }); setFile(null); }}><option value="photo">Photograph</option><option value="video">Video</option></select></div><div className="space-y-2"><Label htmlFor="media-file">{mediaDraft.kind === "photo" ? "Photo" : "Video"} file</Label><Input id="media-file" type="file" required accept={mediaDraft.kind === "photo" ? "image/jpeg,image/png,image/webp" : "video/mp4,video/webm"} onChange={(event) => setFile(event.target.files?.[0] ?? null)} /><p className="text-xs text-muted-foreground">{mediaDraft.kind === "photo" ? "JPG, PNG or WebP, up to 15MB. Optimized WebP sizes are stored." : "MP4 or WebM, up to 200MB."}</p></div></div>}
            {!editing && mediaDraft.kind === "video" && <div className="space-y-2"><Label htmlFor="media-poster">Video cover image (optional)</Label><Input id="media-poster" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setPosterFile(event.target.files?.[0] ?? null)} /></div>}
            <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="media-title">Title</Label><Input id="media-title" required maxLength={160} value={mediaDraft.title} onChange={(event) => setMediaDraft({ ...mediaDraft, title: event.target.value })} /></div><div className="space-y-2"><Label htmlFor="media-category">Category</Label><select id="media-category" className={selectClass} value={mediaDraft.category} onChange={(event) => setMediaDraft({ ...mediaDraft, category: event.target.value })}>{MEDIA_CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></div></div>
            <div className="space-y-2"><Label htmlFor="media-caption">Caption</Label><Textarea id="media-caption" rows={3} maxLength={1000} value={mediaDraft.caption} onChange={(event) => setMediaDraft({ ...mediaDraft, caption: event.target.value })} /></div>
            {mediaDraft.kind === "photo" && <div className="space-y-2"><Label htmlFor="media-alt">Alternative text</Label><Input id="media-alt" required maxLength={300} value={mediaDraft.alt_text} onChange={(event) => setMediaDraft({ ...mediaDraft, alt_text: event.target.value })} /><p className="text-xs text-muted-foreground">Describe the photo for visitors who cannot see it.</p></div>}
            <div className="grid gap-4 sm:grid-cols-3"><div className="space-y-2"><Label htmlFor="media-album">Album</Label><select id="media-album" className={selectClass} value={mediaDraft.album_id ?? ""} onChange={(event) => setMediaDraft({ ...mediaDraft, album_id: event.target.value || null })}><option value="">No album</option>{albums.map((album) => <option key={album.id} value={album.id}>{album.title}</option>)}</select></div><div className="space-y-2"><Label htmlFor="media-project">Project gallery</Label><select id="media-project" className={selectClass} value={mediaDraft.project_id ?? ""} onChange={(event) => setMediaDraft({ ...mediaDraft, project_id: event.target.value || null })}><option value="">No project</option>{linksQuery.data?.projects.map((project) => <option key={project.id} value={project.id}>{project.title}{project.archived ? " (archived)" : ""}</option>)}</select></div><div className="space-y-2"><Label htmlFor="media-event">Event gallery</Label><select id="media-event" className={selectClass} value={mediaDraft.event_id ?? ""} onChange={(event) => setMediaDraft({ ...mediaDraft, event_id: event.target.value || null })}><option value="">No event</option>{linksQuery.data?.events.map((event) => <option key={event.id} value={event.id}>{event.title}{event.archived ? " (archived)" : ""}</option>)}</select></div></div>
            <div className="grid gap-4 rounded-xl bg-soft p-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="media-consent">Consent status</Label><select id="media-consent" className={selectClass} value={mediaDraft.consent_status} onChange={(event) => { const status = event.target.value as MediaDraft["consent_status"]; setMediaDraft({ ...mediaDraft, consent_status: status, sensitive_subjects: status === "no_people" ? false : mediaDraft.sensitive_subjects }); }}><option value="consent_pending">Consent pending</option><option value="no_people">No identifiable people</option><option value="consent_confirmed">Consent confirmed</option></select></div><label className="flex items-end gap-3 pb-2 text-sm"><input type="checkbox" className="size-4 accent-emerald" checked={mediaDraft.sensitive_subjects} onChange={(event) => setMediaDraft({ ...mediaDraft, sensitive_subjects: event.target.checked, consent_status: event.target.checked && mediaDraft.consent_status === "no_people" ? "consent_pending" : mediaDraft.consent_status })} />Includes children or vulnerable people</label></div>
            <div className="grid gap-4 sm:grid-cols-3"><div className="space-y-2"><Label htmlFor="media-order">Display order</Label><Input id="media-order" type="number" min={0} value={mediaDraft.sort_order} onChange={(event) => setMediaDraft({ ...mediaDraft, sort_order: Number(event.target.value) })} /></div><label className="flex items-end gap-3 pb-2 text-sm"><input type="checkbox" className="size-4 accent-emerald" checked={mediaDraft.featured} onChange={(event) => setMediaDraft({ ...mediaDraft, featured: event.target.checked })} />Featured image</label><label className="flex items-end gap-3 pb-2 text-sm"><input type="checkbox" className="size-4 accent-emerald" checked={mediaDraft.published} onChange={(event) => setMediaDraft({ ...mediaDraft, published: event.target.checked })} />Visible publicly</label></div>
            <Button type="submit" disabled={saveMedia.isPending} className="justify-self-end">{saveMedia.isPending ? <Loader2 className="animate-spin" /> : <Upload />}{saveMedia.isPending ? "Saving…" : editing ? "Save media" : "Upload and save"}</Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={albumOpen} onOpenChange={setAlbumOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingAlbum ? "Edit album" : "Create album"}</DialogTitle><DialogDescription>Albums group approved photos and videos on the public gallery.</DialogDescription></DialogHeader>
          <form className="grid gap-5" onSubmit={(event) => { event.preventDefault(); saveAlbum.mutate(); }}>
            <div className="space-y-2"><Label htmlFor="album-title">Album title</Label><Input id="album-title" required value={albumDraft.title} onChange={(event) => setAlbumDraft({ ...albumDraft, title: event.target.value, slug: editingAlbum ? albumDraft.slug : slugify(event.target.value) })} /></div>
            <div className="space-y-2"><Label htmlFor="album-slug">Album link</Label><Input id="album-slug" required value={albumDraft.slug} onChange={(event) => setAlbumDraft({ ...albumDraft, slug: slugify(event.target.value) })} /></div>
            <div className="space-y-2"><Label htmlFor="album-description">Description</Label><Textarea id="album-description" rows={4} value={albumDraft.description} onChange={(event) => setAlbumDraft({ ...albumDraft, description: event.target.value })} /></div>
            <div className="grid grid-cols-2 gap-4"><div className="space-y-2"><Label htmlFor="album-order">Display order</Label><Input id="album-order" type="number" min={0} value={albumDraft.sort_order} onChange={(event) => setAlbumDraft({ ...albumDraft, sort_order: Number(event.target.value) })} /></div><label className="flex items-end gap-3 pb-2 text-sm"><input type="checkbox" className="size-4 accent-emerald" checked={albumDraft.published} onChange={(event) => setAlbumDraft({ ...albumDraft, published: event.target.checked })} />Visible publicly</label></div>
            <Button type="submit" disabled={saveAlbum.isPending} className="justify-self-end">{saveAlbum.isPending && <Loader2 className="animate-spin" />}{editingAlbum ? "Save album" : "Create album"}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
