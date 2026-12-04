"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Bike,
  Car,
  Clock,
  Footprints,
  LocateFixed,
  MapPinPlus,
  Navigation,
  ArrowRight,
  X,
  Loader2,
} from "lucide-react";
import { getCategoryMeta, PLACE_CATEGORIES } from "@/lib/categories";
import type {
  PlaceCategory,
  RouteResult,
  Temple,
  TravelMode,
} from "@/types/database";
import { useLanguage } from "./LanguageProvider";

const TempleMap = dynamic(
  () => import("./TempleMap").then((mod) => mod.TempleMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-stone-100 text-sm text-stone-500">
        Loading Siem Reap map...
      </div>
    ),
  }
);

function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

function formatDuration(seconds: number): string {
  const mins = Math.round(seconds / 60);
  if (mins < 60) return `${mins} min`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return `${hrs}h ${rem}m`;
}

interface MapExplorerProps {
  temples: Temple[];
  embedded?: boolean;
  externalFilter?: "all" | PlaceCategory;
  externalSelectedSlug?: string | null;
  externalMode?: TravelMode;
}

export function MapExplorer({
  temples,
  embedded = false,
  externalFilter = "all",
  externalSelectedSlug,
  externalMode,
}: MapExplorerProps) {
  const { t } = useLanguage();
  const [filter, setFilter] = useState<"all" | PlaceCategory>(externalFilter);
  const [selectedTemple, setSelectedTemple] = useState<Temple | null>(
    temples[0] ?? null
  );

  const visiblePlaces = useMemo(() => {
    if (filter === "all") return temples;
    return temples.filter((p) => (p.category ?? "temple") === filter);
  }, [temples, filter]);

  const placesByCategory = useMemo(() => {
    return PLACE_CATEGORIES.map((cat) => ({
      cat,
      items: temples.filter((p) => (p.category ?? "temple") === cat.id),
    })).filter((group) => group.items.length > 0);
  }, [temples]);

  // Directions state
  const [directionsOpen, setDirectionsOpen] = useState(false);

  // Pick-pin-to-add-place state
  const [pickMode, setPickMode] = useState(false);
  const [pickedLocation, setPickedLocation] = useState<[number, number] | null>(
    null
  );
  const [fromValue, setFromValue] = useState<string>(
    temples[0]?.slug ?? "my-location"
  );
  const [toSlug, setToSlug] = useState<string>(
    temples[1]?.slug ?? temples[0]?.slug ?? ""
  );
  const [mode, setMode] = useState<TravelMode>("driving");
  const [userLocation, setUserLocation] = useState<[number, number] | null>(
    null
  );
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const routeCacheRef = useRef<Map<string, RouteResult>>(new Map());

  useEffect(() => {
    if (externalFilter) setFilter(externalFilter);
  }, [externalFilter]);

  useEffect(() => {
    if (externalMode) setMode(externalMode);
  }, [externalMode]);

  useEffect(() => {
    if (!externalSelectedSlug) return;
    const match = temples.find((item) => item.slug === externalSelectedSlug);
    if (match) {
      setSelectedTemple(match);
      setToSlug(match.slug);
    }
  }, [externalSelectedSlug, temples]);

  const templeBySlug = useMemo(() => {
    const map = new Map<string, Temple>();
    temples.forEach((item) => map.set(item.slug, item));
    return map;
  }, [temples]);

  function handleUseMyLocation() {
    setGpsError(null);
    if (!navigator.geolocation) {
      setGpsError("Geolocation is not supported by your browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation([pos.coords.latitude, pos.coords.longitude]);
        setFromValue("my-location");
      },
      () => {
        setGpsError("Unable to access GPS. Please allow location permission.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function fetchRoute(overrideMode?: TravelMode) {
    const activeMode = overrideMode ?? mode;
    const toTemple = templeBySlug.get(toSlug);
    if (!toTemple) return;

    let fromCoords: [number, number] | null = null;
    if (fromValue === "my-location") {
      fromCoords = userLocation;
    } else {
      const fromTemple = templeBySlug.get(fromValue);
      if (fromTemple) {
        fromCoords = [fromTemple.latitude, fromTemple.longitude];
      }
    }

    if (!fromCoords) {
      setGpsError("Tap 'My Location' first or choose a starting temple.");
      return;
    }

    const clientCacheKey = `${fromCoords[0].toFixed(4)},${fromCoords[1].toFixed(4)}->${toTemple.latitude.toFixed(4)},${toTemple.longitude.toFixed(4)}:${activeMode}`;
    const cachedRoute = routeCacheRef.current.get(clientCacheKey);
    if (cachedRoute) {
      setGpsError(null);
      setRoute(cachedRoute);
      return;
    }

    setGpsError(null);
    setRouteLoading(true);
    try {
      const params = new URLSearchParams({
        fromLat: String(fromCoords[0]),
        fromLng: String(fromCoords[1]),
        toLat: String(toTemple.latitude),
        toLng: String(toTemple.longitude),
        mode: activeMode,
      });
      const res = await fetch(`/api/directions?${params.toString()}`);
      if (!res.ok) throw new Error("Route request failed");
      const data: RouteResult = await res.json();
      routeCacheRef.current.set(clientCacheKey, data);
      setRoute(data);
    } catch {
      setGpsError("Could not calculate route right now.");
    } finally {
      setRouteLoading(false);
    }
  }

  function handleDirectionsToTemple(temple: Temple) {
    setToSlug(temple.slug);
    setDirectionsOpen(true);
  }

  return (
    <div
      className={
        embedded
          ? "relative h-[76vh] min-h-[540px] w-full overflow-hidden rounded-3xl border border-stone-200 shadow-xl"
          : "relative h-[calc(100vh-7.25rem)] w-full overflow-hidden"
      }
    >
      <TempleMap
        temples={visiblePlaces}
        selectedTemple={selectedTemple}
        onSelectTemple={(item) => {
          if (!pickMode) setSelectedTemple(item);
        }}
        userLocation={userLocation}
        route={route}
        pickMode={pickMode}
        pickedLocation={pickedLocation}
        onPickLocation={(lat, lng) => {
          setPickedLocation([lat, lng]);
          setSelectedTemple(null);
        }}
      />

      {/* Top-right Add Place + Directions buttons */}
      <div className="absolute right-4 top-4 z-20 flex flex-col items-end gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setPickMode((prev) => {
                const next = !prev;
                if (!next) setPickedLocation(null);
                if (next) {
                  setDirectionsOpen(false);
                  setSelectedTemple(null);
                }
                return next;
              });
            }}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-lg transition ${
              pickMode
                ? "bg-rose-600 text-white hover:bg-rose-700"
                : "bg-stone-950 text-white hover:bg-stone-800"
            }`}
          >
            <MapPinPlus className="h-4 w-4" />
            <span>{pickMode ? "Cancel Pin" : "Add Place"}</span>
          </button>
          <button
            onClick={() => {
              setDirectionsOpen((v) => !v);
              setPickMode(false);
              setPickedLocation(null);
            }}
            className="flex items-center gap-2 rounded-xl bg-amber-700 px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-amber-800"
          >
            <Navigation className="h-4 w-4" />
            {t.directions}
          </button>
        </div>

        {/* Pick Mode Instruction & Confirm Card */}
        {pickMode && (
          <div className="w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-rose-200 bg-white/95 p-4 shadow-2xl backdrop-blur-sm">
            <p className="text-sm font-bold text-stone-900">
              {pickedLocation
                ? "Pin Dropped!"
                : "Click anywhere on the map to pin a new place"}
            </p>
            {pickedLocation ? (
              <>
                <p className="mt-1 text-xs text-stone-600">
                  GPS: <code>{pickedLocation[0].toFixed(5)}</code>,{" "}
                  <code>{pickedLocation[1].toFixed(5)}</code>
                  <br />
                  Click elsewhere to move the pin, or continue to add details.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <Link
                    href={`/profile?addPlace=1&lat=${pickedLocation[0].toFixed(
                      6
                    )}&lng=${pickedLocation[1].toFixed(6)}`}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    Continue to Add Place
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </>
            ) : (
              <p className="mt-1 text-xs text-stone-500">
                Tap any spot in Siem Reap to set the exact GPS coordinates for
                your temple, café, market, or activity.
              </p>
            )}
          </div>
        )}

        {directionsOpen && (
          <div className="w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-stone-200 bg-white/95 p-4 shadow-2xl backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-stone-900">
                {t.directions}
              </h2>
              <button
                onClick={() => setDirectionsOpen(false)}
                className="rounded-full p-1 text-stone-500 hover:bg-stone-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 space-y-2.5">
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-stone-600">
                    {t.from}
                  </label>
                  <button
                    type="button"
                    onClick={handleUseMyLocation}
                    className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                  >
                    <LocateFixed className="h-3.5 w-3.5" />
                    {t.myLocation}
                  </button>
                </div>
                <select
                  value={fromValue}
                  onChange={(e) => setFromValue(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 focus:border-amber-600 focus:outline-none"
                >
                  {userLocation && (
                    <option value="my-location">📍 {t.myLocation} (GPS)</option>
                  )}
                  {placesByCategory.map(({ cat, items }) => (
                    <optgroup key={cat.id} label={cat.shortLabel}>
                      {items.map((item) => (
                        <option key={item.id} value={item.slug}>
                          {cat.emoji} {item.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-stone-600">
                  {t.to}
                </label>
                <select
                  value={toSlug}
                  onChange={(e) => setToSlug(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 focus:border-amber-600 focus:outline-none"
                >
                  {placesByCategory.map(({ cat, items }) => (
                    <optgroup key={cat.id} label={cat.shortLabel}>
                      {items.map((item) => (
                        <option key={item.id} value={item.slug}>
                          {cat.emoji} {item.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              {/* Mode selector */}
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                {(
                  [
                    { id: "driving", label: t.tukTukCar, Icon: Car },
                    { id: "cycling", label: t.bicycle, Icon: Bike },
                    { id: "walking", label: t.walking, Icon: Footprints },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setMode(id);
                      if (route) fetchRoute(id);
                    }}
                    className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2 text-[11px] font-medium transition ${
                      mode === id
                        ? "border-amber-700 bg-amber-50 text-amber-800"
                        : "border-stone-200 bg-white text-stone-600 hover:bg-stone-50"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="truncate">{label}</span>
                  </button>
                ))}
              </div>

              {gpsError && <p className="text-xs text-red-600">{gpsError}</p>}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => fetchRoute()}
                  disabled={routeLoading}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800 disabled:opacity-60"
                >
                  {routeLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {t.getRoute}
                </button>
                {route && (
                  <button
                    type="button"
                    onClick={() => setRoute(null)}
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
                  >
                    Clear
                  </button>
                )}
              </div>

              {route && (
                <div className="rounded-xl bg-amber-50 p-3 text-xs text-stone-800">
                  <div className="flex items-center justify-between font-semibold">
                    <span>{formatDistance(route.distanceMeters)}</span>
                    <span>{formatDuration(route.durationSeconds)}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-stone-500">
                    Route via {route.provider}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Selected Temple Preview Card (bottom sheet on mobile, bottom-left on desktop) */}
      {selectedTemple && (
        <div className="absolute bottom-4 left-4 right-4 z-20 sm:right-auto sm:w-96">
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl">
            <div className="flex gap-3 p-3">
              <img
                src={selectedTemple.cover_image_url}
                alt={selectedTemple.name}
                className="h-24 w-24 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    {(() => {
                      const meta = getCategoryMeta(selectedTemple.category);
                      return (
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
                        >
                          {meta.emoji} {meta.label}
                        </span>
                      );
                    })()}
                    <h3 className="mt-0.5 truncate text-base font-bold text-stone-900">
                      {selectedTemple.name}
                    </h3>
                  </div>
                  <button
                    onClick={() => setSelectedTemple(null)}
                    className="rounded-full p-1 text-stone-400 hover:bg-stone-100"
                    aria-label="Close preview"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-stone-600">
                  {selectedTemple.short_description}
                </p>
                <div className="mt-2 flex items-center gap-1 text-[11px] text-stone-500">
                  <Clock className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">
                    {selectedTemple.opening_hours}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 border-t border-stone-100 bg-stone-50 px-3 py-2.5">
              <button
                type="button"
                onClick={() => handleDirectionsToTemple(selectedTemple)}
                className="flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100"
              >
                <Navigation className="h-3.5 w-3.5" />
                {t.directions}
              </button>
              <Link
                href={
                  selectedTemple.category === "temple" || !selectedTemple.category
                    ? `/temples/${selectedTemple.slug}`
                    : `/things-to-do/${selectedTemple.slug}`
                }
                className="ml-auto flex items-center gap-1.5 rounded-xl bg-stone-950 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-stone-800"
              >
                View Details
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
