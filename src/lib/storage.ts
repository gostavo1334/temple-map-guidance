import { createClient } from "./supabase/client";

export const TEMPLE_MEDIA_BUCKET = "temple-media";
export const TRAVELER_PHOTOS_BUCKET = "traveler-photos";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return "Only JPEG, PNG, and WebP images are supported.";
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return "Image must be 5 MB or smaller.";
  }
  return null;
}

/**
 * Resize large phone photos client-side before uploading to Supabase Storage.
 */
export async function compressImageIfNeeded(
  file: File,
  maxWidth = 1920,
  quality = 0.85
): Promise<File> {
  if (typeof window === "undefined" || !file.type.startsWith("image/")) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      if (img.width <= maxWidth && file.size <= 1.5 * 1024 * 1024) {
        resolve(file);
        return;
      }

      const scale = Math.min(1, maxWidth / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const outputType = file.type === "image/png" ? "image/png" : "image/jpeg";
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          resolve(
            new File([blob], file.name, {
              type: outputType,
              lastModified: Date.now(),
            })
          );
        },
        outputType,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

/**
 * Upload a traveler photo to Supabase Storage:
 * Bucket: traveler-photos
 * Path: {userId}/{postId}/{uuid}.{ext}
 */
export async function uploadTravelerPhoto(
  file: File,
  userId: string,
  postId: string
): Promise<string> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const supabase = createClient();
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
    );
  }

  const prepared = await compressImageIfNeeded(file);
  const ext = prepared.name.split(".").pop()?.toLowerCase() || "jpg";
  const filePath = `${userId}/${postId}/${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(TRAVELER_PHOTOS_BUCKET)
    .upload(filePath, prepared, {
      cacheControl: "3600",
      upsert: false,
      contentType: prepared.type,
    });

  if (uploadError) {
    throw new Error(`Upload failed: ${uploadError.message}`);
  }

  const { data } = supabase.storage
    .from(TRAVELER_PHOTOS_BUCKET)
    .getPublicUrl(filePath);

  return data.publicUrl;
}

/**
 * Extract storage object path from a public Supabase Storage URL and delete it.
 */
export async function deleteTravelerPhotoByUrl(publicUrl: string): Promise<void> {
  const supabase = createClient();
  if (!supabase) return;

  const marker = `/storage/v1/object/public/${TRAVELER_PHOTOS_BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return;

  const objectPath = decodeURIComponent(publicUrl.slice(idx + marker.length));
  await supabase.storage.from(TRAVELER_PHOTOS_BUCKET).remove([objectPath]);
}

/**
 * Upload an official temple cover or gallery photo to Supabase Storage:
 * Bucket: temple-media
 * Path: temples/{slug}/cover.{ext} or temples/{slug}/gallery/{uuid}.{ext}
 */
export async function uploadTempleMedia(
  file: File,
  slug: string,
  kind: "cover" | "gallery"
): Promise<string> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const supabase = createClient();
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const prepared = await compressImageIfNeeded(file);
  const ext = prepared.name.split(".").pop()?.toLowerCase() || "jpg";
  const filePath =
    kind === "cover"
      ? `temples/${slug}/cover-${Date.now()}.${ext}`
      : `temples/${slug}/gallery/${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(TEMPLE_MEDIA_BUCKET)
    .upload(filePath, prepared, {
      cacheControl: "3600",
      upsert: true,
      contentType: prepared.type,
    });

  if (uploadError) {
    throw new Error(`Upload failed: ${uploadError.message}`);
  }

  const { data } = supabase.storage
    .from(TEMPLE_MEDIA_BUCKET)
    .getPublicUrl(filePath);

  return data.publicUrl;
}

/**
 * Delete an image from the temple-media bucket by its public URL.
 */
export async function deleteTempleMediaByUrl(publicUrl: string): Promise<void> {
  const supabase = createClient();
  if (!supabase) return;

  const marker = `/storage/v1/object/public/${TEMPLE_MEDIA_BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return;

  const objectPath = decodeURIComponent(publicUrl.slice(idx + marker.length));
  await supabase.storage.from(TEMPLE_MEDIA_BUCKET).remove([objectPath]);
}
