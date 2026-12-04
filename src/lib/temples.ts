import { unstable_cache } from "next/cache";
import { SEED_ACTIVITIES, SEED_ALL_PLACES } from "@/data/temples-seed";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { redisGet, redisSet } from "@/lib/redis";
import type { Temple, TempleImage } from "@/types/database";

export const PLACES_CACHE_TAG = "places";
const CACHE_TTL_SECONDS = 300; // 5 minutes

const fetchAllPlacesUncached = async (): Promise<Temple[]> => {
  // 1. Check Upstash Redis first
  const cached = await redisGet<Temple[]>("places:all");
  if (cached && cached.length > 0) {
    return cached;
  }

  // 2. Query Supabase PostgreSQL
  try {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return SEED_ALL_PLACES;

    const { data, error } = await supabase
      .from("temples")
      .select("*")
      .order("name", { ascending: true });

    if (error || !data || data.length === 0) {
      return SEED_ALL_PLACES;
    }

    const rows = (data as Temple[])
      .filter((item) => !item.approval_status || item.approval_status === "approved")
      .map((item) => ({
        ...item,
        category: item.category ?? ("temple" as const),
      }));

    const hasActivities = rows.some((r) => r.category === "activity");
    const result = hasActivities ? rows : [...rows, ...SEED_ACTIVITIES];

    // 3. Store in Upstash Redis
    await redisSet("places:all", result, CACHE_TTL_SECONDS);
    return result;
  } catch {
    return SEED_ALL_PLACES;
  }
};

export const getAllPlaces = unstable_cache(
  fetchAllPlacesUncached,
  ["all-places"],
  {
    revalidate: CACHE_TTL_SECONDS,
    tags: [PLACES_CACHE_TAG],
  }
);

export async function getTemples(): Promise<Temple[]> {
  const all = await getAllPlaces();
  return all.filter((p) => (p.category ?? "temple") === "temple");
}

export async function getThingsToDo(): Promise<Temple[]> {
  const all = await getAllPlaces();
  return all.filter((p) => p.category === "activity");
}

type PlaceDetailResult = { temple: Temple | null; images: TempleImage[] };

const fetchTempleBySlugUncached = async (
  slug: string
): Promise<PlaceDetailResult> => {
  // 1. Check Upstash Redis first
  const cached = await redisGet<PlaceDetailResult>(`place:${slug}`);
  if (cached && cached.temple) {
    return cached;
  }

  const seedMatch = SEED_ALL_PLACES.find((t) => t.slug === slug) ?? null;

  try {
    const supabase = createPublicSupabaseClient();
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

    if (
      error ||
      !temple ||
      ((temple as Temple).approval_status &&
        (temple as Temple).approval_status !== "approved")
    ) {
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

    const result: PlaceDetailResult = {
      temple: {
        ...(temple as Temple),
        category: (temple as Temple).category ?? "temple",
      },
      images: (images as TempleImage[]) ?? [],
    };

    // 2. Store in Upstash Redis
    await redisSet(`place:${slug}`, result, CACHE_TTL_SECONDS);
    return result;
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
};

export async function getTempleBySlug(slug: string): Promise<PlaceDetailResult> {
  const cachedFn = unstable_cache(
    () => fetchTempleBySlugUncached(slug),
    ["place-by-slug", slug],
    {
      revalidate: CACHE_TTL_SECONDS,
      tags: [PLACES_CACHE_TAG, `place-${slug}`],
    }
  );
  return cachedFn();
}
