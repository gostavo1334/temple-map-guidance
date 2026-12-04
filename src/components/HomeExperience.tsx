"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUpRight, Compass } from "lucide-react";
import { PLACE_CATEGORIES } from "@/lib/categories";
import type { PlaceCategory, Temple, TravelMode } from "@/types/database";

export function HomeExperience({ places }: { places: Temple[] }) {
  const router = useRouter();
  const [heroCategory, setHeroCategory] = useState<"all" | PlaceCategory>(
    "all"
  );
  const [heroDestination, setHeroDestination] = useState<string>(
    places[0]?.slug ?? ""
  );
  const [heroMode, setHeroMode] = useState<TravelMode>("driving");
  const [navigating, setNavigating] = useState(false);

  const touchStartY = useRef<number | null>(null);
  const hasNavigatedRef = useRef(false);

  const filteredHeroDestinations = useMemo(() => {
    if (heroCategory === "all") return places;
    return places.filter((p) => (p.category ?? "temple") === heroCategory);
  }, [places, heroCategory]);

  // Navigate to /map when user scrolls down on the landing hero
  useEffect(() => {
    function goToMap() {
      if (hasNavigatedRef.current) return;
      hasNavigatedRef.current = true;
      setNavigating(true);
      router.push("/map");
    }

    function onWheel(e: WheelEvent) {
      if (e.deltaY > 25) {
        goToMap();
      }
    }

    function onTouchStart(e: TouchEvent) {
      touchStartY.current = e.touches[0]?.clientY ?? null;
    }

    function onTouchMove(e: TouchEvent) {
      if (touchStartY.current === null) return;
      const currentY = e.touches[0]?.clientY ?? touchStartY.current;
      if (touchStartY.current - currentY > 45) {
        goToMap();
      }
    }

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [router]);

  function handleHeroExplore(e: React.FormEvent) {
    e.preventDefault();
    if (hasNavigatedRef.current) return;
    hasNavigatedRef.current = true;
    setNavigating(true);

    const params = new URLSearchParams();
    if (heroCategory !== "all") params.set("category", heroCategory);
    if (heroDestination) params.set("place", heroDestination);
    if (heroMode) params.set("mode", heroMode);

    const query = params.toString();
    router.push(query ? `/map?${query}` : "/map");
  }

  return (
    <section
      className={`relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-stone-950 text-white transition-opacity duration-300 ${
        navigating ? "opacity-60" : "opacity-100"
      }`}
    >
      {/* Full-bleed Looping Background Video (0:00 - 1:35) with Ta Prohm Poster */}
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster="/images/hero-ta-prohm.jpg"
        className="absolute inset-0 h-full w-full object-cover object-center"
      >
        <source src="/videos/hero-siem-reap.mp4" type="video/mp4" />
      </video>
      {/* Editorial dark gradient scrim */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/30 to-black/80" />

      {/* Spacer for transparent fixed navbar */}
      <div className="h-20" />

      {/* Main Hero Content Grid */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-10 sm:px-8">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          {/* Left: Stacked Uppercase Display Headline */}
          <div className="lg:col-span-7">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/25 px-3.5 py-1 text-xs font-medium tracking-widest uppercase text-white/90 backdrop-blur-xs">
              <Compass className="h-3.5 w-3.5 text-amber-400" />
              Siem Reap &amp; Angkor Park
            </p>
            <h1 className="text-4xl font-normal leading-[1.03] tracking-tight uppercase text-white sm:text-6xl lg:text-7xl">
              EXPLORE
              <br />
              SIEM REAP
              <br />
              LIKE NEVER
              <br />
              BEFORE
            </h1>
          </div>

          {/* Right: Editorial Subtitle + Glassmorphic Pill CTA */}
          <div className="flex flex-col items-start gap-5 lg:col-span-5 lg:items-end lg:pb-3">
            <p className="max-w-sm text-sm leading-relaxed text-white/85 sm:text-base lg:text-right">
              Sacred Angkor temples, hidden jungle pathways, vibrant local
              experiences, and real-time routes across Cambodia&apos;s cultural
              heart.
            </p>
            <Link
              href="/map"
              className="group inline-flex items-center gap-2.5 rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white hover:text-stone-950"
            >
              <span>Interactive Siem Reap Map</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        {/* Floating Glassmorphic Quick-Action Bar */}
        <form
          onSubmit={handleHeroExplore}
          className="mt-10 rounded-3xl border border-white/20 bg-black/45 p-3 shadow-2xl backdrop-blur-xl sm:mt-14 sm:p-4"
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-center">
            {/* Category */}
            <div className="lg:col-span-3">
              <label className="block px-3 text-[11px] font-medium uppercase tracking-wider text-white/60">
                Category
              </label>
              <select
                value={heroCategory}
                onChange={(e) => {
                  const next = e.target.value as "all" | PlaceCategory;
                  setHeroCategory(next);
                  const nextList =
                    next === "all"
                      ? places
                      : places.filter(
                          (p) => (p.category ?? "temple") === next
                        );
                  if (nextList[0]) setHeroDestination(nextList[0].slug);
                }}
                className="mt-1 w-full rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm font-medium text-white focus:border-white/50 focus:outline-none"
              >
                <option value="all" className="text-stone-900">
                  All Places ({places.length})
                </option>
                {PLACE_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id} className="text-stone-900">
                    {cat.emoji} {cat.shortLabel}
                  </option>
                ))}
              </select>
            </div>

            {/* Destination */}
            <div className="lg:col-span-4">
              <label className="block px-3 text-[11px] font-medium uppercase tracking-wider text-white/60">
                Destination
              </label>
              <select
                value={heroDestination}
                onChange={(e) => setHeroDestination(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm font-medium text-white focus:border-white/50 focus:outline-none"
              >
                {filteredHeroDestinations.map((place) => (
                  <option
                    key={place.id}
                    value={place.slug}
                    className="text-stone-900"
                  >
                    {place.category === "activity" ? "★ " : "⛩ "}
                    {place.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Travel Mode */}
            <div className="lg:col-span-3">
              <label className="block px-3 text-[11px] font-medium uppercase tracking-wider text-white/60">
                Travel Style
              </label>
              <select
                value={heroMode}
                onChange={(e) => setHeroMode(e.target.value as TravelMode)}
                className="mt-1 w-full rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm font-medium text-white focus:border-white/50 focus:outline-none"
              >
                <option value="driving" className="text-stone-900">
                  Tuk-Tuk / Car
                </option>
                <option value="cycling" className="text-stone-900">
                  Bicycle
                </option>
                <option value="walking" className="text-stone-900">
                  Walking
                </option>
              </select>
            </div>

            {/* White Pill Submit Button */}
            <div className="lg:col-span-2 lg:pt-5">
              <button
                type="submit"
                className="w-full rounded-full bg-white px-6 py-3 text-sm font-semibold text-stone-950 shadow-md transition hover:bg-stone-100"
              >
                Explore
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Scroll Down Cue -> opens /map */}
      <div className="relative z-10 pb-6 text-center">
        <Link
          href="/map"
          className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wider uppercase text-white/80 transition hover:text-white"
        >
          <span>Scroll Down to Open Interactive Siem Reap Map</span>
          <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
        </Link>
      </div>
    </section>
  );
}
