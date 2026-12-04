import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, Info, MapPin, Ticket } from "lucide-react";
import { getTempleBySlug } from "@/lib/temples";
import { PhotoGallery } from "@/components/PhotoGallery";
import { TempleBlog } from "@/components/TempleBlog";

export const revalidate = 60;

export default async function TempleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { temple, images } = await getTempleBySlug(slug);

  if (!temple) {
    notFound();
  }

  const galleryItems =
    images.length > 0
      ? images
      : [
          {
            id: `${temple.id}-cover`,
            image_url: temple.cover_image_url,
            caption: temple.name,
          },
        ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-8">
      <Link
        href="/map"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-amber-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Map
      </Link>

      {/* Hero Cover */}
      <div className="mt-4 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
        <div className="aspect-16/9 w-full overflow-hidden bg-stone-100">
          <img
            src={temple.cover_image_url}
            alt={temple.name}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="p-5 sm:p-7">
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            {temple.name}
          </h1>
          <p className="mt-2 text-base text-stone-700">
            {temple.short_description}
          </p>

          {/* Practical Info Grid */}
          <div className="mt-6 grid gap-3 rounded-xl bg-amber-50/70 p-4 sm:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Opening Hours
                </p>
                <p className="mt-0.5 text-sm font-medium text-stone-900">
                  {temple.opening_hours}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Ticket className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Ticket Info
                </p>
                <p className="mt-0.5 text-sm font-medium text-stone-900">
                  {temple.ticket_info}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  GPS Coordinates
                </p>
                <p className="mt-0.5 text-sm font-medium text-stone-900">
                  {temple.latitude.toFixed(5)}, {temple.longitude.toFixed(5)}
                </p>
              </div>
            </div>
          </div>

          {/* History */}
          <div className="mt-6">
            <h2 className="text-lg font-bold text-stone-900">History</h2>
            <p className="mt-2 leading-relaxed text-stone-700">
              {temple.history}
            </p>
          </div>

          {/* Visitor Tips */}
          {temple.tips && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              <div>
                <h3 className="text-sm font-bold text-stone-900">
                  Visitor Tips
                </h3>
                <p className="mt-1 text-sm text-stone-700">{temple.tips}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Photo Gallery + Lightbox */}
      <section className="mt-8">
        <h2 className="mb-3 text-xl font-bold text-stone-900">Photo Gallery</h2>
        <PhotoGallery items={galleryItems} templeName={temple.name} />
      </section>

      {/* Traveler Blog, Supabase Storage Photo Upload, Likes, Comments */}
      <TempleBlog templeId={temple.id} templeName={temple.name} />
    </div>
  );
}
