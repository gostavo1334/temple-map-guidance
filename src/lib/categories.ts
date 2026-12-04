import type { PlaceCategory } from "@/types/database";

export interface CategoryMeta {
  id: PlaceCategory;
  label: string;
  shortLabel: string;
  emoji: string;
  pinColor: string;
  activePinColor: string;
  badgeClass: string;
  activePillClass: string;
}

export const PLACE_CATEGORIES: CategoryMeta[] = [
  {
    id: "temple",
    label: "Temple",
    shortLabel: "Temples",
    emoji: "⛩",
    pinColor: "#d97706",
    activePinColor: "#b45309",
    badgeClass: "bg-amber-100 text-amber-800",
    activePillClass: "bg-amber-700 text-white",
  },
  {
    id: "activity",
    label: "Thing to Do",
    shortLabel: "Things to Do",
    emoji: "★",
    pinColor: "#059669",
    activePinColor: "#047857",
    badgeClass: "bg-emerald-100 text-emerald-800",
    activePillClass: "bg-emerald-700 text-white",
  },
  {
    id: "restaurant",
    label: "Restaurant",
    shortLabel: "Restaurants",
    emoji: "🍽",
    pinColor: "#e11d48",
    activePinColor: "#be123c",
    badgeClass: "bg-rose-100 text-rose-800",
    activePillClass: "bg-rose-600 text-white",
  },
  {
    id: "cafe",
    label: "Cafe",
    shortLabel: "Cafes",
    emoji: "☕",
    pinColor: "#9a3412",
    activePinColor: "#7c2d12",
    badgeClass: "bg-orange-100 text-orange-900",
    activePillClass: "bg-orange-800 text-white",
  },
  {
    id: "bar",
    label: "Bar",
    shortLabel: "Bars",
    emoji: "🍸",
    pinColor: "#7c3aed",
    activePinColor: "#6d28d9",
    badgeClass: "bg-violet-100 text-violet-800",
    activePillClass: "bg-violet-700 text-white",
  },
  {
    id: "local_market",
    label: "Local Market",
    shortLabel: "Local Markets",
    emoji: "🧺",
    pinColor: "#0d9488",
    activePinColor: "#0f766e",
    badgeClass: "bg-teal-100 text-teal-800",
    activePillClass: "bg-teal-700 text-white",
  },
  {
    id: "mall",
    label: "Mall & Shopping",
    shortLabel: "Malls",
    emoji: "🛍",
    pinColor: "#4f46e5",
    activePinColor: "#4338ca",
    badgeClass: "bg-indigo-100 text-indigo-800",
    activePillClass: "bg-indigo-700 text-white",
  },
  {
    id: "museum",
    label: "Museum",
    shortLabel: "Museums",
    emoji: "🏛",
    pinColor: "#1d4ed8",
    activePinColor: "#1e40af",
    badgeClass: "bg-blue-100 text-blue-800",
    activePillClass: "bg-blue-700 text-white",
  },
  {
    id: "rental",
    label: "Motor & Bike Rental",
    shortLabel: "Motor & Bike Rental",
    emoji: "🛵",
    pinColor: "#0284c7",
    activePinColor: "#0369a1",
    badgeClass: "bg-sky-100 text-sky-800",
    activePillClass: "bg-sky-700 text-white",
  },
];

export const CATEGORY_MAP: Record<PlaceCategory, CategoryMeta> =
  PLACE_CATEGORIES.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<PlaceCategory, CategoryMeta>);

export function isValidCategory(value: string | undefined): value is PlaceCategory {
  return Boolean(value && value in CATEGORY_MAP);
}

export function getCategoryMeta(category?: PlaceCategory): CategoryMeta {
  return CATEGORY_MAP[category ?? "temple"] ?? PLACE_CATEGORIES[0];
}
