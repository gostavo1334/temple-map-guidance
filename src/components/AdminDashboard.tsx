"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import {
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  Flag,
  ImagePlus,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  deleteTempleMediaByUrl,
  deleteTravelerPhotoByUrl,
  uploadTempleMedia,
} from "@/lib/storage";
import type { Post, Temple, TempleImage } from "@/types/database";
import { AuthModal } from "./AuthModal";

interface ReportRow {
  id: string;
  target_type: "post" | "comment";
  target_id: string;
  reporter_id: string;
  reason: string;
  created_at: string;
}

const EMPTY_FORM = {
  id: "",
  name: "",
  slug: "",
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
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);

  const [activeTab, setActiveTab] = useState<"temples" | "moderation">(
    "temples"
  );

  // Temples state
  const [temples, setTemples] = useState<Temple[]>([]);
  const [galleryByTemple, setGalleryByTemple] = useState<
    Record<string, TempleImage[]>
  >({});
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [savingTemple, setSavingTemple] = useState(false);
  const [uploadingGalleryFor, setUploadingGalleryFor] = useState<string | null>(
    null
  );
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Moderation state
  const [posts, setPosts] = useState<Post[]>([]);
  const [reports, setReports] = useState<ReportRow[]>([]);

  const configured = isSupabaseConfigured();

  const loadAdminData = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) return;

    const [
      { data: templeRows },
      { data: imageRows },
      { data: postRows },
      { data: reportRows },
    ] = await Promise.all([
      supabase.from("temples").select("*").order("name", { ascending: true }),
      supabase
        .from("temple_images")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase
        .from("posts")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("reports")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    setTemples((templeRows as Temple[]) ?? []);
    const grouped: Record<string, TempleImage[]> = {};
    ((imageRows as TempleImage[]) ?? []).forEach((img) => {
      if (!grouped[img.temple_id]) grouped[img.temple_id] = [];
      grouped[img.temple_id].push(img);
    });
    setGalleryByTemple(grouped);
    setPosts((postRows as Post[]) ?? []);
    setReports((reportRows as ReportRow[]) ?? []);
  }, []);

  const checkAdminSession = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) {
      setCheckingAuth(false);
      return;
    }

    setCheckingAuth(true);
    const {
      data: { user: currentUser },
    } = await supabase.auth.getUser();
    setUser(currentUser);

    if (!currentUser) {
      setIsAdmin(false);
      setCheckingAuth(false);
      return;
    }

    const { data: adminRow } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", currentUser.id)
      .maybeSingle();

    const allowed = Boolean(adminRow);
    setIsAdmin(allowed);
    setCheckingAuth(false);

    if (allowed) {
      await loadAdminData();
    }
  }, [loadAdminData]);

  useEffect(() => {
    checkAdminSession();

    const supabase = createClient();
    if (!supabase) return;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      checkAdminSession();
    });
    return () => subscription.unsubscribe();
  }, [checkAdminSession]);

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
      await loadAdminData();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to save temple."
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
    setStatusMsg(`Deleted "${temple.name}".`);
    await loadAdminData();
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
      setStatusMsg(`Uploaded gallery photo for "${temple.name}".`);
      await loadAdminData();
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
    await loadAdminData();
  }

  async function handleTogglePostStatus(post: Post) {
    const supabase = createClient();
    if (!supabase) return;
    const nextStatus = post.status === "published" ? "hidden" : "published";
    await supabase
      .from("posts")
      .update({ status: nextStatus })
      .eq("id", post.id);
    await loadAdminData();
  }

  async function handleDeletePost(post: Post) {
    if (!confirm(`Permanently delete post "${post.title}"?`)) return;
    const supabase = createClient();
    if (!supabase) return;

    for (const url of post.photo_urls ?? []) {
      await deleteTravelerPhotoByUrl(url);
    }
    await supabase.from("posts").delete().eq("id", post.id);
    await loadAdminData();
  }

  async function handleDismissReport(reportId: string) {
    const supabase = createClient();
    if (!supabase) return;
    await supabase.from("reports").delete().eq("id", reportId);
    await loadAdminData();
  }

  if (!configured) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          <h1 className="text-lg font-bold">Supabase Not Configured</h1>
          <p className="mt-2">
            Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{" "}
            <code>.env.local</code> and run the SQL migrations to use the Admin
            Dashboard.
          </p>
        </div>
      </div>
    );
  }

  if (checkingAuth) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-stone-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Checking admin session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <ShieldCheck className="mx-auto h-12 w-12 text-amber-700" />
        <h1 className="mt-4 text-2xl font-bold text-stone-900">
          Admin Dashboard
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Sign in with your Supabase admin account to manage temples, upload
          official photos to Supabase Storage, and moderate traveler posts.
        </p>
        <button
          onClick={() => setAuthOpen(true)}
          className="mt-6 rounded-xl bg-amber-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-amber-800"
        >
          Sign In as Admin
        </button>
        <AuthModal
          open={authOpen}
          onClose={() => setAuthOpen(false)}
          onSuccess={checkAdminSession}
        />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
          <h1 className="text-xl font-bold text-stone-900">
            Admin Access Required
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            You are signed in as <strong>{user.email}</strong>, which is not yet
            in the <code>admin_users</code> table.
          </p>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-stone-500">
            Run this in your Supabase SQL Editor (after running
            002_admin_policies.sql):
          </p>
          <pre className="mt-2 overflow-x-auto rounded-xl bg-stone-900 p-4 text-xs text-amber-300">
{`insert into public.admin_users (user_id, email)
values ('${user.id}', '${user.email ?? ""}')
on conflict (user_id) do nothing;`}
          </pre>
          <button
            onClick={checkAdminSession}
            className="mt-4 rounded-xl bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800"
          >
            I ran the SQL — Check Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-stone-900">
            <ShieldCheck className="h-6 w-6 text-amber-700" />
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Signed in as {user.email}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("temples")}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === "temples"
                ? "bg-amber-700 text-white"
                : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
            }`}
          >
            Temples ({temples.length})
          </button>
          <button
            onClick={() => setActiveTab("moderation")}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === "moderation"
                ? "bg-amber-700 text-white"
                : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
            }`}
          >
            Moderation ({reports.length} reports)
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {/* TAB 1: TEMPLES MANAGEMENT */}
      {activeTab === "temples" && (
        <div className="mt-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-stone-900">
              Temples &amp; Official Photos (<code>temple-media</code>)
            </h2>
            <button
              onClick={openNewTempleForm}
              className="flex items-center gap-1.5 rounded-xl bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800"
            >
              <Plus className="h-4 w-4" />
              Add Temple
            </button>
          </div>

          {formOpen && (
            <form
              onSubmit={handleSaveTemple}
              className="mb-8 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-stone-900">
                  {form.id ? `Edit ${form.name}` : "Add New Temple"}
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
                    Temple Name *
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
                    Ticket Info *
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
                      setForm((f) => ({
                        ...f,
                        short_description: e.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700">
                    History *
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

                {/* Cover image upload to Supabase Storage */}
                <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
                  <label className="block text-xs font-semibold text-stone-700">
                    Cover Image (Upload to Supabase Storage{" "}
                    <code>temple-media</code> or paste URL)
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
                        onChange={(e) =>
                          setCoverFile(e.target.files?.[0] ?? null)
                        }
                        className="hidden"
                      />
                    </label>
                    <input
                      value={form.cover_image_url}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          cover_image_url: e.target.value,
                        }))
                      }
                      placeholder="https://..."
                      className="min-w-[220px] flex-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingTemple}
                  className="flex items-center gap-2 rounded-xl bg-amber-700 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-800 disabled:opacity-60"
                >
                  {savingTemple && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Temple
                </button>
              </div>
            </form>
          )}

          {temples.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-8 text-center text-sm text-stone-600">
              No temples in your Supabase database yet. Click{" "}
              <strong>Add Temple</strong> above or run{" "}
              <code>node --env-file=.env.local scripts/seed-supabase.mjs</code>.
            </div>
          ) : (
            <div className="space-y-4">
              {temples.map((temple) => {
                const imgs = galleryByTemple[temple.id] ?? [];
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
                        <div className="flex items-center gap-2">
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
                        <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50">
                          {uploadingGalleryFor === temple.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <ImagePlus className="h-3.5 w-3.5 text-amber-700" />
                          )}
                          <span>Add Gallery Photo</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) =>
                              handleUploadGalleryPhoto(temple, e)
                            }
                            className="hidden"
                          />
                        </label>
                        <button
                          onClick={() => openEditTempleForm(temple)}
                          className="rounded-xl border border-stone-300 p-2 text-stone-600 hover:bg-stone-50"
                          title="Edit temple"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteTemple(temple)}
                          className="rounded-xl border border-red-200 p-2 text-red-600 hover:bg-red-50"
                          title="Delete temple"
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
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MODERATION & REPORTS */}
      {activeTab === "moderation" && (
        <div className="mt-6 space-y-8">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900">
              <Flag className="h-5 w-5 text-amber-700" />
              User Reports ({reports.length})
            </h2>
            {reports.length === 0 ? (
              <p className="mt-2 text-sm text-stone-500">
                No open reports right now.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {reports.map((rep) => (
                  <div
                    key={rep.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs"
                  >
                    <div>
                      <span className="font-bold uppercase text-amber-800">
                        {rep.target_type}
                      </span>{" "}
                      &middot; ID: <code>{rep.target_id}</code>
                      <p className="mt-0.5 text-stone-700">{rep.reason}</p>
                    </div>
                    <button
                      onClick={() => handleDismissReport(rep.id)}
                      className="rounded-lg bg-white px-3 py-1.5 font-semibold text-stone-700 shadow-xs hover:bg-stone-100"
                    >
                      Dismiss Report
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="text-lg font-bold text-stone-900">
              All Traveler Posts ({posts.length})
            </h2>
            {posts.length === 0 ? (
              <p className="mt-2 text-sm text-stone-500">
                No traveler posts yet.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {posts.map((post) => (
                  <div
                    key={post.id}
                    className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-stone-900">
                          {post.title}
                        </h3>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            post.status === "published"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-stone-200 text-stone-700"
                          }`}
                        >
                          {post.status}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500">
                        By {post.author_name || "Traveler"} &middot;{" "}
                        {new Date(post.created_at).toLocaleString()}
                      </p>
                      <p className="mt-2 text-sm text-stone-700">
                        {post.content}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleTogglePostStatus(post)}
                        className="flex items-center gap-1.5 rounded-xl border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                      >
                        {post.status === "published" ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" />
                            Hide
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" />
                            Publish
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleDeletePost(post)}
                        className="flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
