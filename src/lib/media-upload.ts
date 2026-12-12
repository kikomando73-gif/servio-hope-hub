import { supabase } from "@/integrations/supabase/client";

const TEN_YEARS = 60 * 60 * 24 * 365 * 10;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const VIDEO_TYPES = ["video/mp4", "video/webm"];

export type UploadedGalleryMedia = {
  kind: "photo" | "video";
  mediaUrl: string;
  thumbnailUrl: string | null;
  storagePaths: string[];
};

async function imageDerivative(file: File, maxWidth: number, quality: number): Promise<Blob> {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error("Use a JPG, PNG or WebP image.");
  if (file.size > 15 * 1024 * 1024) throw new Error("Images must be 15MB or smaller.");
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, maxWidth / bitmap.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Your browser could not optimize this image.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", quality));
    if (!blob) throw new Error("Your browser could not optimize this image.");
    return blob;
  } finally {
    bitmap.close();
  }
}

async function signedUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from("media").createSignedUrl(path, TEN_YEARS);
  if (error || !data) throw error ?? new Error("Could not create a secure media link.");
  return data.signedUrl;
}

async function uploadBlob(path: string, body: Blob | File, contentType: string): Promise<void> {
  const { error } = await supabase.storage.from("media").upload(path, body, { contentType, cacheControl: "31536000" });
  if (error) throw error;
}

export async function uploadGalleryMedia(file: File, posterFile?: File): Promise<UploadedGalleryMedia> {
  const isPhoto = IMAGE_TYPES.includes(file.type);
  const isVideo = VIDEO_TYPES.includes(file.type);
  if (!isPhoto && !isVideo) throw new Error("Upload a JPG, PNG, WebP, MP4 or WebM file.");
  if (isVideo && file.size > 200 * 1024 * 1024) throw new Error("Videos must be 200MB or smaller.");

  const prefix = `gallery/${new Date().getFullYear()}/${crypto.randomUUID()}`;
  const paths: string[] = [];
  try {
    if (isPhoto) {
      const displayPath = `${prefix}-display.webp`;
      const thumbnailPath = `${prefix}-thumbnail.webp`;
      const [display, thumbnail] = await Promise.all([imageDerivative(file, 1600, 0.84), imageDerivative(file, 640, 0.78)]);
      await uploadBlob(displayPath, display, "image/webp");
      paths.push(displayPath);
      await uploadBlob(thumbnailPath, thumbnail, "image/webp");
      paths.push(thumbnailPath);
      const [mediaUrl, thumbnailUrl] = await Promise.all([signedUrl(displayPath), signedUrl(thumbnailPath)]);
      return { kind: "photo", mediaUrl, thumbnailUrl, storagePaths: paths };
    }

    const extension = file.type === "video/mp4" ? "mp4" : "webm";
    const videoPath = `${prefix}-video.${extension}`;
    await uploadBlob(videoPath, file, file.type);
    paths.push(videoPath);
    let thumbnailUrl: string | null = null;
    if (posterFile) {
      const posterPath = `${prefix}-poster.webp`;
      const poster = await imageDerivative(posterFile, 960, 0.8);
      await uploadBlob(posterPath, poster, "image/webp");
      paths.push(posterPath);
      thumbnailUrl = await signedUrl(posterPath);
    }
    return { kind: "video", mediaUrl: await signedUrl(videoPath), thumbnailUrl, storagePaths: paths };
  } catch (error) {
    if (paths.length) await supabase.storage.from("media").remove(paths);
    throw error;
  }
}
