import { getAllPlaces } from "@/lib/temples";
import { isValidCategory } from "@/lib/categories";
import { MapExplorer } from "@/components/MapExplorer";
import type { PlaceCategory, TravelMode } from "@/types/database";

export const revalidate = 300;

export const metadata = {
  title: "Interactive Siem Reap Map | Siem Reap Temple Guide",
  description:
    "Explore Angkor temples, restaurants, cafes, bars, markets, museums, rentals, and things to do in Siem Reap on an interactive map.",
};

export default async function MapPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    place?: string;
    mode?: string;
  }>;
}) {
  const [places, params] = await Promise.all([getAllPlaces(), searchParams]);

  const initialFilter: "all" | PlaceCategory = isValidCategory(params.category)
    ? params.category
    : "all";

  const initialMode: TravelMode =
    params.mode === "driving" ||
    params.mode === "cycling" ||
    params.mode === "walking"
      ? params.mode
      : "driving";

  return (
    <MapExplorer
      temples={places}
      externalFilter={initialFilter}
      externalSelectedSlug={params.place ?? null}
      externalMode={initialMode}
    />
  );
}
