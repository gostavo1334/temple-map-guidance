import { NextRequest, NextResponse } from "next/server";
import type { RouteResult, TravelMode } from "@/types/database";

const ORS_PROFILES: Record<TravelMode, string> = {
  driving: "driving-car",
  cycling: "cycling-regular",
  walking: "foot-walking",
};

const OSRM_PROFILES: Record<TravelMode, string> = {
  driving: "driving",
  cycling: "bike",
  walking: "foot",
};

function haversineMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const fromLat = Number(searchParams.get("fromLat"));
  const fromLng = Number(searchParams.get("fromLng"));
  const toLat = Number(searchParams.get("toLat"));
  const toLng = Number(searchParams.get("toLng"));
  const modeParam = (searchParams.get("mode") ?? "driving") as TravelMode;
  const mode: TravelMode = ["driving", "cycling", "walking"].includes(modeParam)
    ? modeParam
    : "driving";

  if (
    [fromLat, fromLng, toLat, toLng].some((v) => Number.isNaN(v)) ||
    Math.abs(fromLat) > 90 ||
    Math.abs(toLat) > 90
  ) {
    return NextResponse.json(
      { error: "Invalid from/to coordinates." },
      { status: 400 }
    );
  }

  // 1. Try OpenRouteService if API key is configured
  const orsKey = process.env.OPENROUTESERVICE_API_KEY;
  if (orsKey) {
    try {
      const orsUrl = `https://api.openrouteservice.org/v2/directions/${ORS_PROFILES[mode]}?start=${fromLng},${fromLat}&end=${toLng},${toLat}`;
      const res = await fetch(orsUrl, {
        headers: { Authorization: orsKey },
        next: { revalidate: 300 },
      });
      if (res.ok) {
        const json = await res.json();
        const feature = json.features?.[0];
        if (feature) {
          const coords = (feature.geometry.coordinates as [number, number][]).map(
            ([lng, lat]): [number, number] => [lat, lng]
          );
          const summary = feature.properties?.summary;
          const result: RouteResult = {
            coordinates: coords,
            distanceMeters: summary?.distance ?? 0,
            durationSeconds: summary?.duration ?? 0,
            mode,
            provider: "OpenRouteService",
          };
          return NextResponse.json(result);
        }
      }
    } catch {
      // Fall through to OSRM
    }
  }

  // 2. Try free OSRM public router
  try {
    const osrmUrl = `https://router.project-osrm.org/route/v1/${OSRM_PROFILES[mode]}/${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson`;
    const res = await fetch(osrmUrl, { next: { revalidate: 300 } });
    if (res.ok) {
      const json = await res.json();
      const route = json.routes?.[0];
      if (route) {
        const coords = (route.geometry.coordinates as [number, number][]).map(
          ([lng, lat]): [number, number] => [lat, lng]
        );
        const result: RouteResult = {
          coordinates: coords,
          distanceMeters: route.distance,
          durationSeconds: route.duration,
          mode,
          provider: "OSRM",
        };
        return NextResponse.json(result);
      }
    }
  } catch {
    // Fall through to straight-line estimate
  }

  // 3. Offline / fallback estimate
  const distanceMeters = haversineMeters(fromLat, fromLng, toLat, toLng) * 1.25;
  const speedMps = mode === "driving" ? 8.3 : mode === "cycling" ? 4.2 : 1.3;
  const fallback: RouteResult = {
    coordinates: [
      [fromLat, fromLng],
      [toLat, toLng],
    ],
    distanceMeters,
    durationSeconds: Math.round(distanceMeters / speedMps),
    mode,
    provider: "Estimated",
  };

  return NextResponse.json(fallback);
}
