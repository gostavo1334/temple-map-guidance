import { SEED_TEMPLES } from "@/data/temples-seed";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Temple, TempleImage } from "@/types/database";

export async function getTemples(): Promise<Temple[]> {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return SEED_TEMPLES;

    const { data, error } = await supabase
      .from("temples")
      .select("*")
      .order("name", { ascending: true });

    if (error || !data || data.length === 0) {
      return SEED_TEMPLES;
    }

    return data as Temple[];
  } catch {
    return SEED_TEMPLES;
  }
}

export async function getTempleBySlug(
  slug: string
): Promise<{ temple: Temple | null; images: TempleImage[] }> {
  const seedMatch = SEED_TEMPLES.find((t) => t.slug === slug) ?? null;

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      if (!seedMatch) return { temple: null, images: [] };
      return {
        temple: seedMatch,
        images: seedMatch.gallery.map((g) => ({
          ...g,
          temple_id: seedMatch.id,
        })),
      };
    }

    const { data: temple, error } = await supabase
      .from("temples")
      .select("*")
      .eq("slug", slug)
      .single();

    if (error || !temple) {
      if (!seedMatch) return { temple: null, images: [] };
      return {
        temple: seedMatch,
        images: seedMatch.gallery.map((g) => ({
          ...g,
          temple_id: seedMatch.id,
        })),
      };
    }

    const { data: images } = await supabase
      .from("temple_images")
      .select("*")
      .eq("temple_id", temple.id)
      .order("sort_order", { ascending: true });

    return {
      temple: temple as Temple,
      images: (images as TempleImage[]) ?? [],
    };
  } catch {
    if (!seedMatch) return { temple: null, images: [] };
    return {
      temple: seedMatch,
      images: seedMatch.gallery.map((g) => ({
        ...g,
        temple_id: seedMatch.id,
      })),
    };
  }
}
