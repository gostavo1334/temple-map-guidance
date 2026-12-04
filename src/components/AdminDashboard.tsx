"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Camera,
  CheckCircle2,
  ImagePlus,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { deleteTempleMediaByUrl, uploadTempleMedia } from "@/lib/storage";
import { getCategoryMeta, PLACE_CATEGORIES } from "@/lib/categories";
import type { PlaceCategory, Temple, TempleImage } from "@/types/database";

const EMPTY_FORM = {
  id: "",
  name: "",
  slug: "",
  category: "temple" as PlaceCategory,
  short_description: "",
  history: "",
  latitude: "13.4125",
  longitude: "103.8670",
  opening_hours: "07:30 – 17:30 daily",
  ticket_info: "Angkor Pass required",
  tips: "",
  cover_image_url: "",
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function AdminDashboard() {
  const [temples, setTemples] = useState<Temple[]>([]);
  const [galleryByTemple, setGalleryByTemple] = useState<
    Record<string, TempleImage[]>
  >({});
  const [loading, setLoading] = useState(true);
  const [placeFilter, setPlaceFilter] = useState<"all" | PlaceCategory>("all");

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [savingTemple, setSavingTemple] = useState(false);
  const [uploadingGalleryFor, setUploadingGalleryFor] = useState<string | null>(
    null
  );
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadPlaces = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const [{ data: templeRows }, { data: imageRows }] = await Promise.all([
      supabase.from("temples").select("*").order("name", { ascending: true }),
      supabase
        .from("temple_images")
        .select("*")
        .order("sort_order", { ascending: true }),
    ]);

    setTemples((templeRows as Temple[]) ?? []);
    const grouped: Record<string, TempleImage[]> = {};
    ((imageRows as TempleImage[]) ?? []).forEach((img) => {
      if (!grouped[img.temple_id]) grouped[img.temple_id] = [];
      grouped[img.temple_id].push(img);
    });
    setGalleryByTemple(grouped);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadPlaces();
  }, [loadPlaces]);

  function openNewTempleForm() {
    setForm(EMPTY_FORM);
    setCoverFile(null);
    setErrorMsg(null);
    setStatusMsg(null);
    setFormOpen(true);
  }

  function openEditTempleForm(temple: Temple) {
    setForm({
      id: temple.id,
      name: temple.name,
      slug: temple.slug,
      category: temple.category ?? "temple",
      short_description: temple.short_description,
      history: temple.history,
      latitude: String(temple.latitude),
      longitude: String(temple.longitude),
      opening_hours: temple.opening_hours,
      ticket_info: temple.ticket_info,
      tips: temple.tips ?? "",
      cover_image_url: temple.cover_image_url,
    });
    setCoverFile(null);
    setErrorMsg(null);
    setStatusMsg(null);
    setFormOpen(true);
  }

  async function handleSaveTemple(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) return;

    setSavingTemple(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const cleanSlug = form.slug.trim() || slugify(form.name);
      let coverUrl = form.cover_image_url.trim();

      if (coverFile) {
        coverUrl = await uploadTempleMedia(coverFile, cleanSlug, "cover");
      }

      if (!coverUrl) {
        throw new Error(
          "Please upload a cover photo or provide a cover image URL."
        );
      }

      const payload = {
        name: form.name.trim(),
        slug: cleanSlug,
        category: form.category,
        short_description: form.short_description.trim(),
        history: form.history.trim(),
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        opening_hours: form.opening_hours.trim(),
        ticket_info: form.ticket_info.trim(),
        tips: form.tips.trim() || null,
        cover_image_url: coverUrl,
      };

      if (form.id) {
        const { error } = await supabase
          .from("temples")
          .update(payload)
          .eq("id", form.id);
        if (error) throw error;
        setStatusMsg(`Updated "${payload.name}".`);
      } else {
        const { error } = await supabase.from("temples").insert(payload);
        if (error) throw error;
        setStatusMsg(`Created "${payload.name}".`);
      }

      setFormOpen(false);
      setCoverFile(null);
      await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
      await loadPlaces();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to save place."
      );
    } finally {
      setSavingTemple(false);
    }
  }

  async function handleDeleteTemple(temple: Temple) {
    if (!confirm(`Delete "${temple.name}" and its gallery images?`)) return;
    const supabase = createClient();
    if (!supabase) return;

    await deleteTempleMediaByUrl(temple.cover_image_url);
    const imgs = galleryByTemple[temple.id] ?? [];
    for (const img of imgs) {
      await deleteTempleMediaByUrl(img.image_url);
    }

    await supabase.from("temples").delete().eq("id", temple.id);
    await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
    setStatusMsg(`Deleted "${temple.name}".`);
    await loadPlaces();
  }

  async function handleUploadGalleryPhoto(
    temple: Temple,
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;

    const supabase = createClient();
    if (!supabase) return;

    setUploadingGalleryFor(temple.id);
    setErrorMsg(null);
    try {
      const publicUrl = await uploadTempleMedia(file, temple.slug, "gallery");
      const currentCount = (galleryByTemple[temple.id] ?? []).length;
      const { error } = await supabase.from("temple_images").insert({
        temple_id: temple.id,
        image_url: publicUrl,
        caption: temple.name,
        sort_order: currentCount + 1,
      });
      if (error) throw error;
      await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
      setStatusMsg(`Uploaded gallery photo for "${temple.name}".`);
      await loadPlaces();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gallery upload failed."
      );
    } finally {
      setUploadingGalleryFor(null);
      e.target.value = "";
    }
  }

  async function handleDeleteGalleryImage(img: TempleImage) {
    const supabase = createClient();
    if (!supabase) return;
    await deleteTempleMediaByUrl(img.image_url);
    await supabase.from("temple_images").delete().eq("id", img.id);
    await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
    await loadPlaces();
  }

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-stone-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading places...
      </div>
    );
  }

  const filtered = temples.filter((temple) =>
    placeFilter === "all"
      ? true
      : (temple.category ?? "temple") === placeFilter
  );

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-950">
            Places &amp; Temples
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Add, edit, and upload official cover &amp; gallery photos to{" "}
            <code>temple-media</code>.
          </p>
        </div>

        <button
          onClick={openNewTempleForm}
          className="flex items-center gap-1.5 rounded-full bg-amber-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-800"
        >
          <Plus className="h-4 w-4" />
          Add Place
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setPlaceFilter("all")}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            placeFilter === "all"
              ? "bg-stone-950 text-white"
              : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
          }`}
        >
          All ({temples.length})
        </button>
        {PLACE_CATEGORIES.map((cat) => {
          const count = temples.filter(
            (t) => (t.category ?? "temple") === cat.id
          ).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setPlaceFilter(cat.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                placeFilter === cat.id
                  ? cat.activePillClass
                  : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              {cat.emoji} {cat.shortLabel} ({count})
            </button>
          );
        })}
      </div>

      {statusMsg && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {formOpen && (
        <form
          onSubmit={handleSaveTemple}
          className="mt-6 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-stone-900">
              {form.id ? `Edit ${form.name}` : "Add New Place"}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-full p-1 text-stone-500 hover:bg-stone-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-stone-700">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    category: e.target.value as PlaceCategory,
                  }))
                }
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                {PLACE_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.emoji} {cat.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700">
                Place Name *
              </label>
              <input
                required
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    name: e.target.value,
                    slug: f.id ? f.slug : slugify(e.target.value),
                  }))
                }
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                placeholder="e.g., Angkor Wat"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700">
                Slug *
              </label>
              <input
                required
                value={form.slug}
                onChange={(e) =>
                  setForm((f) => ({ ...f, slug: slugify(e.target.value) }))
                }
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                placeholder="angkor-wat"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700">
                Opening Hours *
              </label>
              <input
                required
                value={form.opening_hours}
                onChange={(e) =>
                  setForm((f) => ({ ...f, opening_hours: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700">
                Latitude *
              </label>
              <input
                required
                type="number"
                step="any"
                value={form.latitude}
                onChange={(e) =>
                  setForm((f) => ({ ...f, latitude: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700">
                Longitude *
              </label>
              <input
                required
                type="number"
                step="any"
                value={form.longitude}
                onChange={(e) =>
                  setForm((f) => ({ ...f, longitude: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-stone-700">
                Ticket / Price Info *
              </label>
              <input
                required
                value={form.ticket_info}
                onChange={(e) =>
                  setForm((f) => ({ ...f, ticket_info: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <label className="block text-xs font-medium text-stone-700">
                Short Description *
              </label>
              <textarea
                required
                rows={2}
                value={form.short_description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, short_description: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700">
                History / Details *
              </label>
              <textarea
                required
                rows={3}
                value={form.history}
                onChange={(e) =>
                  setForm((f) => ({ ...f, history: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700">
                Visitor Tips
              </label>
              <textarea
                rows={2}
                value={form.tips}
                onChange={(e) =>
                  setForm((f) => ({ ...f, tips: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="rounded-2xl border border-stone-200 bg-stone-50 p-3">
              <label className="block text-xs font-semibold text-stone-700">
                Cover Image (Upload to <code>temple-media</code> or paste URL)
              </label>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100">
                  <Camera className="h-4 w-4 text-amber-700" />
                  <span>
                    {coverFile ? coverFile.name : "Choose Cover Photo"}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
                    className="hidden"
                  />
                </label>
                <input
                  value={form.cover_image_url}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, cover_image_url: e.target.value }))
                  }
                  placeholder="https://..."
                  className="min-w-[200px] flex-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingTemple}
              className="flex items-center gap-2 rounded-full bg-stone-950 px-5 py-2 text-sm font-semibold text-white hover:bg-stone-800 disabled:opacity-60"
            >
              {savingTemple && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Place
            </button>
          </div>
        </form>
      )}

      {/* Places List */}
      <div className="mt-6 space-y-4">
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-stone-300 bg-stone-50 p-8 text-center text-sm text-stone-500">
            No places found in this category yet.
          </div>
        ) : (
          filtered.map((temple) => {
            const imgs = galleryByTemple[temple.id] ?? [];
            const catMeta = getCategoryMeta(temple.category);
            return (
              <div
                key={temple.id}
                className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs"
              >
                <div className="flex flex-wrap items-start gap-4">
                  <img
                    src={temple.cover_image_url}
                    alt={temple.name}
                    className="h-20 w-28 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${catMeta.badgeClass}`}
                      >
                        {catMeta.emoji} {catMeta.label}
                      </span>
                      <h3 className="text-base font-bold text-stone-900">
                        {temple.name}
                      </h3>
                      <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs text-stone-600">
                        /{temple.slug}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-stone-600">
                      {temple.short_description}
                    </p>
                    <p className="mt-1.5 flex items-center gap-1 text-[11px] text-stone-500">
                      <MapPin className="h-3.5 w-3.5" />
                      {temple.latitude.toFixed(5)},{" "}
                      {temple.longitude.toFixed(5)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="flex cursor-pointer items-center gap-1.5 rounded-full border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50">
                      {uploadingGalleryFor === temple.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="h-3.5 w-3.5 text-amber-700" />
                      )}
                      <span>Add Photo</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => handleUploadGalleryPhoto(temple, e)}
                        className="hidden"
                      />
                    </label>
                    <button
                      onClick={() => openEditTempleForm(temple)}
                      className="rounded-full border border-stone-300 p-2 text-stone-600 hover:bg-stone-50"
                      title="Edit place"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteTemple(temple)}
                      className="rounded-full border border-red-200 p-2 text-red-600 hover:bg-red-50"
                      title="Delete place"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {imgs.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-stone-100 pt-3">
                    {imgs.map((img) => (
                      <div key={img.id} className="group relative">
                        <img
                          src={img.image_url}
                          alt={img.caption || temple.name}
                          className="h-14 w-14 rounded-lg object-cover"
                        />
                        <button
                          onClick={() => handleDeleteGalleryImage(img)}
                          className="absolute -right-1.5 -top-1.5 hidden rounded-full bg-red-600 p-0.5 text-white group-hover:block"
                          title="Remove gallery image"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
