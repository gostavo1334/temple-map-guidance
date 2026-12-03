import Link from "next/link";
import { Clock, MapPin, Ticket } from "lucide-react";
import { getTemples } from "@/lib/temples";

export const revalidate = 60;

export default async function TemplesDirectoryPage() {
  const temples = await getTemples();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
          Siem Reap &amp; Angkor Temples
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Explore {temples.length} curated temples with GPS coordinates,
          opening hours, photo galleries, and traveler tips.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {temples.map((temple) => (
          <Link
            key={temple.id}
            href={`/temples/${temple.slug}`}
            className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="aspect-16/10 w-full overflow-hidden bg-stone-100">
              <img
                src={temple.cover_image_url}
                alt={temple.name}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
            </div>
            <div className="p-4">
              <h2 className="text-lg font-bold text-stone-900 group-hover:text-amber-700">
                {temple.name}
              </h2>
              <p className="mt-1.5 line-clamp-2 text-sm text-stone-600">
                {temple.short_description}
              </p>

              <div className="mt-4 space-y-1.5 border-t border-stone-100 pt-3 text-xs text-stone-500">
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-amber-700" />
                  <span className="truncate">{temple.opening_hours}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Ticket className="h-3.5 w-3.5 text-amber-700" />
                  <span className="truncate">{temple.ticket_info}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-amber-700" />
                  <span>
                    {temple.latitude.toFixed(4)}, {temple.longitude.toFixed(4)}
                  </span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
