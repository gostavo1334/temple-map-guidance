import Link from "next/link";
import { ArrowUpRight, Clock, MapPin, Ticket } from "lucide-react";
import { getTemples } from "@/lib/temples";

export const revalidate = 300;

export default async function TemplesDirectoryPage() {
  const temples = await getTemples();

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-widest uppercase text-amber-700">
            Sacred Heritage
          </p>
          <h1 className="mt-1 text-3xl font-medium tracking-tight uppercase text-stone-950 sm:text-4xl">
            Siem Reap &amp; Angkor Temples
          </h1>
        </div>
        <p className="max-w-md text-sm text-stone-500">
          Explore {temples.length} curated temples with GPS coordinates,
          opening hours, photo galleries, and traveler stories.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {temples.map((temple) => (
          <Link
            key={temple.id}
            href={`/temples/${temple.slug}`}
            className="group overflow-hidden rounded-3xl border border-stone-200/80 bg-white transition hover:-translate-y-1 hover:shadow-xl"
          >
            <div className="relative aspect-16/11 w-full overflow-hidden bg-stone-100">
              <img
                src={temple.cover_image_url}
                alt={temple.name}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-stone-950 shadow-sm transition group-hover:scale-110">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
            <div className="p-5">
              <h2 className="text-lg font-semibold tracking-tight text-stone-950 group-hover:text-amber-800">
                {temple.name}
              </h2>
              <p className="mt-1.5 line-clamp-2 text-sm text-stone-500">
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
