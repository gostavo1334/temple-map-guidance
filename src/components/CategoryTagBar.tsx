"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { PLACE_CATEGORIES } from "@/lib/categories";

export function CategoryTagBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Keep landing hero (/) and admin pages clean without the category strip
  if (pathname === "/" || pathname.startsWith("/admin")) {
    return null;
  }

  const activeCategory =
    pathname === "/map"
      ? searchParams.get("category") ?? "all"
      : pathname.startsWith("/temples")
      ? "temple"
      : pathname.startsWith("/things-to-do")
      ? "activity"
      : "";

  return (
    <div className="border-b border-stone-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="flex items-center gap-2 overflow-x-auto py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <Link
            href="/map"
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              activeCategory === "all"
                ? "bg-stone-950 text-white"
                : "border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
            }`}
          >
            All Places
          </Link>

          {PLACE_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <Link
                key={cat.id}
                href={`/map?category=${cat.id}`}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? cat.activePillClass
                    : "border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
                }`}
              >
                <span>{cat.emoji}</span>
                <span>{cat.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
