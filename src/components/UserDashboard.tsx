"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import {
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Heart,
  Loader2,
  LocateFixed,
  Mail,
  MapPin,
  MessageSquare,
  Plus,
  Save,
  Ticket,
  Trash2,
  User as UserIcon,
  X,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  deleteTravelerPhotoByUrl,
  uploadTravelerPhoto,
} from "@/lib/storage";
import { getCategoryMeta, PLACE_CATEGORIES } from "@/lib/categories";
import type { Comment, PlaceCategory, Post, Temple } from "@/types/database";
import { AuthModal } from "./AuthModal";

const LocationPickerMap = dynamic(
  () => import("./LocationPickerMap").then((m) => m.LocationPickerMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-56 w-full items-center justify-center rounded-2xl border border-stone-200 bg-stone-50 text-xs text-stone-500">
        Loading map picker...
      </div>
    ),
  }
);

interface EnrichedComment extends Comment {
  post_title?: string;
  place_name?: string;
  place_slug?: string;
  place_category?: PlaceCategory;
}

interface EnrichedPost extends Post {
  place_name?: string;
  place_slug?: string;
  place_category?: PlaceCategory;
}

const EMPTY_PLACE_FORM = {
  name: "",
  slug: "",
  category: "cafe" as PlaceCategory,
  short_description: "",
  history: "",
  latitude: "13.3633",
  longitude: "103.8564",
  opening_hours: "08:00 – 18:00 daily",
  ticket_info: "Free entry",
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

export function UserDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);

  const [activeTab, setActiveTab] = useState<
    "profile" | "places" | "comments" | "posts"
  >("places");

  // Profile edit state
  const [displayName, setDisplayName] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  // User data
  const [myPlaces, setMyPlaces] = useState<Temple[]>([]);
  const [myPosts, setMyPosts] = useState<EnrichedPost[]>([]);
  const [myComments, setMyComments] = useState<EnrichedComment[]>([]);
  const [likesGivenCount, setLikesGivenCount] = useState(0);

  // Add Place form state
  const [placeFormOpen, setPlaceFormOpen] = useState(false);
  const [placeForm, setPlaceForm] = useState(EMPTY_PLACE_FORM);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [savingPlace, setSavingPlace] = useState(false);
  const [placeMsg, setPlaceMsg] = useState<string | null>(null);
  const [placeErr, setPlaceErr] = useState<string | null>(null);

  const configured = isSupabaseConfigured();

  const loadUserData = useCallback(async (currentUser: User) => {
    const supabase = createClient();
    if (!supabase) return;

    const [
      { data: placesData },
      { data: userPlacesData },
      { data: userPosts },
      { data: userComments },
      { data: userLikes },
    ] = await Promise.all([
      supabase.from("temples").select("id, name, slug, category"),
      supabase
        .from("temples")
        .select("*")
        .eq("created_by", currentUser.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("posts")
        .select("*")
        .eq("user_id", currentUser.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("comments")
        .select("*")
        .eq("user_id", currentUser.id)
        .order("created_at", { ascending: false }),
      supabase.from("likes").select("post_id").eq("user_id", currentUser.id),
    ]);

    setMyPlaces((userPlacesData as Temple[]) ?? []);

    const placeMap = new Map<string, Partial<Temple>>();
    ((placesData as Partial<Temple>[]) ?? []).forEach((p) => {
      if (p.id) placeMap.set(p.id, p);
    });

    const enrichedPosts: EnrichedPost[] = ((userPosts as Post[]) ?? []).map(
      (post) => {
        const place = placeMap.get(post.temple_id);
        return {
          ...post,
          place_name: place?.name,
          place_slug: place?.slug,
          place_category: place?.category ?? "temple",
        };
      }
    );

    const commentsRaw = (userComments as Comment[]) ?? [];
    const commentPostIds = Array.from(
      new Set(commentsRaw.map((c) => c.post_id))
    );
    const postInfoMap = new Map<string, { title: string; temple_id: string }>();

    if (commentPostIds.length > 0) {
      const { data: relatedPosts } = await supabase
        .from("posts")
        .select("id, title, temple_id")
        .in("id", commentPostIds);

      (
        (relatedPosts as { id: string; title: string; temple_id: string }[]) ??
        []
      ).forEach((p) => postInfoMap.set(p.id, p));
    }

    const enrichedComments: EnrichedComment[] = commentsRaw.map((c) => {
      const postInfo = postInfoMap.get(c.post_id);
      const place = postInfo ? placeMap.get(postInfo.temple_id) : undefined;
      return {
        ...c,
        post_title: postInfo?.title,
        place_name: place?.name,
        place_slug: place?.slug,
        place_category: place?.category ?? "temple",
      };
    });

    setMyPosts(enrichedPosts);
    setMyComments(enrichedComments);
    setLikesGivenCount(userLikes?.length ?? 0);
  }, []);

  const initSession = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const {
      data: { user: currentUser },
    } = await supabase.auth.getUser();
    setUser(currentUser);

    if (currentUser) {
      setDisplayName(
        currentUser.user_metadata?.full_name ||
          currentUser.email?.split("@")[0] ||
          ""
      );
      await loadUserData(currentUser);
    }
    setLoading(false);
  }, [loadUserData]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("addPlace") === "1") {
        setActiveTab("places");
        setPlaceFormOpen(true);
        const lat = params.get("lat");
        const lng = params.get("lng");
        if (lat && lng) {
          setPlaceForm((f) => ({ ...f, latitude: lat, longitude: lng }));
        }
      }
    }

    initSession();

    const supabase = createClient();
    if (!supabase) return;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      initSession();
    });
    return () => subscription.unsubscribe();
  }, [initSession]);

  function handleUseCurrentGps() {
    if (!navigator.geolocation) {
      setPlaceErr("Geolocation is not supported by your browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPlaceForm((f) => ({
          ...f,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        }));
      },
      () => setPlaceErr("Could not read GPS location.")
    );
  }

  async function handleSubmitPlace(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const supabase = createClient();
    if (!supabase) return;

    setSavingPlace(true);
    setPlaceErr(null);
    setPlaceMsg(null);

    try {
      const cleanSlug =
        (placeForm.slug.trim() || slugify(placeForm.name)) +
        "-" +
        Math.random().toString(36).slice(2, 6);

      let coverUrl = placeForm.cover_image_url.trim();
      if (coverFile) {
        coverUrl = await uploadTravelerPhoto(coverFile, user.id, "places");
      }

      if (!coverUrl) {
        throw new Error(
          "Please upload a cover photo or provide an image URL."
        );
      }

      const { error } = await supabase.from("temples").insert({
        name: placeForm.name.trim(),
        slug: cleanSlug,
        category: placeForm.category,
        short_description: placeForm.short_description.trim(),
        history: placeForm.history.trim(),
        latitude: Number(placeForm.latitude),
        longitude: Number(placeForm.longitude),
        opening_hours: placeForm.opening_hours.trim(),
        ticket_info: placeForm.ticket_info.trim(),
        tips: placeForm.tips.trim() || null,
        cover_image_url: coverUrl,
        created_by: user.id,
        submitted_by_email: user.email ?? null,
        approval_status: "pending",
      });

      if (error) throw error;

      setPlaceForm(EMPTY_PLACE_FORM);
      setCoverFile(null);
      setPlaceFormOpen(false);
      setPlaceMsg(
        "Place submitted! It is now Pending Admin Review and will appear on the map once approved."
      );
      await loadUserData(user);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === "object" && err !== null && "message" in err
          ? String((err as { message: unknown }).message)
          : "Failed to submit place.";
      setPlaceErr(msg);
    } finally {
      setSavingPlace(false);
    }
  }

  async function handleDeleteMyPlace(place: Temple) {
    if (!user || !confirm(`Delete your submitted place "${place.name}"?`))
      return;
    const supabase = createClient();
    if (!supabase) return;

    await deleteTravelerPhotoByUrl(place.cover_image_url);
    await supabase.from("temples").delete().eq("id", place.id);
    await loadUserData(user);
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const supabase = createClient();
    if (!supabase) return;

    setSavingProfile(true);
    setProfileMsg(null);
    setProfileErr(null);

    try {
      const { error } = await supabase.auth.updateUser({
        data: { full_name: displayName.trim() },
      });
      if (error) throw error;
      setProfileMsg("Profile updated successfully.");
      await initSession();
    } catch (err) {
      setProfileErr(
        err instanceof Error ? err.message : "Failed to update profile."
      );
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleDeleteComment(commentId: string) {
    if (!user || !confirm("Delete this comment?")) return;
    const supabase = createClient();
    if (!supabase) return;
    await supabase.from("comments").delete().eq("id", commentId);
    await loadUserData(user);
  }

  async function handleDeletePost(post: EnrichedPost) {
    if (!user || !confirm(`Delete post "${post.title}"?`)) return;
    const supabase = createClient();
    if (!supabase) return;
    for (const url of post.photo_urls ?? []) {
      await deleteTravelerPhotoByUrl(url);
    }
    await supabase.from("posts").delete().eq("id", post.id);
    await loadUserData(user);
  }

  function getPlaceHref(slug?: string, category?: PlaceCategory) {
    if (!slug) return "/map";
    return !category || category === "temple"
      ? `/temples/${slug}`
      : `/things-to-do/${slug}`;
  }

  if (!configured) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          Supabase is not configured. Add your keys in <code>.env.local</code>{" "}
          to use the User Dashboard.
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-stone-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading your dashboard...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <UserIcon className="mx-auto h-12 w-12 text-amber-700" />
        <h1 className="mt-4 text-2xl font-bold text-stone-900">
          Traveler Dashboard
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Sign in to add new Siem Reap places, track your submissions, view
          comment history, and manage your profile.
        </p>
        <button
          onClick={() => setAuthOpen(true)}
          className="mt-6 rounded-full bg-stone-950 px-6 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
        >
          Sign In
        </button>
        <AuthModal
          open={authOpen}
          onClose={() => setAuthOpen(false)}
          onSuccess={initSession}
        />
      </div>
    );
  }

  const initial = (displayName || user.email || "T").charAt(0).toUpperCase();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      {/* Header Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-stone-950 text-xl font-bold text-white">
            {initial}
          </div>
          <div>
            <h1 className="text-xl font-bold text-stone-900">
              {displayName || "Angkor Traveler"}
            </h1>
            <p className="flex items-center gap-1.5 text-sm text-stone-500">
              <Mail className="h-3.5 w-3.5" />
              {user.email}
            </p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="flex flex-wrap gap-3 text-center">
          <div className="rounded-2xl bg-stone-50 px-4 py-2">
            <p className="text-lg font-bold text-stone-900">
              {myPlaces.length}
            </p>
            <p className="text-xs text-stone-500">My Places</p>
          </div>
          <div className="rounded-2xl bg-stone-50 px-4 py-2">
            <p className="text-lg font-bold text-stone-900">{myPosts.length}</p>
            <p className="text-xs text-stone-500">Posts</p>
          </div>
          <div className="rounded-2xl bg-stone-50 px-4 py-2">
            <p className="text-lg font-bold text-stone-900">
              {myComments.length}
            </p>
            <p className="text-xs text-stone-500">Comments</p>
          </div>
          <div className="rounded-2xl bg-stone-50 px-4 py-2">
            <p className="text-lg font-bold text-stone-900">
              {likesGivenCount}
            </p>
            <p className="text-xs text-stone-500">Likes</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("places")}
          className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
            activeTab === "places"
              ? "bg-stone-950 text-white"
              : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
          }`}
        >
          <MapPin className="h-4 w-4" />
          My Places ({myPlaces.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("comments")}
          className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
            activeTab === "comments"
              ? "bg-stone-950 text-white"
              : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          Comment History ({myComments.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("posts")}
          className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
            activeTab === "posts"
              ? "bg-stone-950 text-white"
              : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
          }`}
        >
          <FileText className="h-4 w-4" />
          My Posts ({myPosts.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("profile")}
          className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
            activeTab === "profile"
              ? "bg-stone-950 text-white"
              : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
          }`}
        >
          <UserIcon className="h-4 w-4" />
          Profile
        </button>
      </div>

      {/* =================================================================
          TAB: MY PLACES (Add Place + Track Status & Data of Posted Places)
          ================================================================= */}
      {activeTab === "places" && (
        <div className="mt-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-stone-900">
                My Submitted Places
              </h2>
              <p className="text-xs text-stone-500">
                Suggest a hidden temple, café, market, or activity in Siem Reap.
                Once approved by an admin, it goes live on the map!
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setPlaceFormOpen((v) => !v);
                setPlaceErr(null);
              }}
              className="flex items-center gap-1.5 rounded-full bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800"
            >
              <Plus className="h-4 w-4" />
              Add Place
            </button>
          </div>

          {placeMsg && (
            <div className="mb-4 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{placeMsg}</span>
            </div>
          )}
          {placeErr && (
            <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {placeErr}
            </div>
          )}

          {placeFormOpen && (
            <form
              onSubmit={handleSubmitPlace}
              className="mb-6 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-stone-900">
                  Submit a New Siem Reap Place
                </h3>
                <button
                  type="button"
                  onClick={() => setPlaceFormOpen(false)}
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
                    value={placeForm.category}
                    onChange={(e) =>
                      setPlaceForm((f) => ({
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
                    value={placeForm.name}
                    onChange={(e) =>
                      setPlaceForm((f) => ({
                        ...f,
                        name: e.target.value,
                        slug: slugify(e.target.value),
                      }))
                    }
                    placeholder="e.g., Made in Cambodia Market"
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-medium text-stone-700">
                      Latitude *
                    </label>
                    <button
                      type="button"
                      onClick={handleUseCurrentGps}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                    >
                      <LocateFixed className="h-3 w-3" />
                      Use My GPS
                    </button>
                  </div>
                  <input
                    required
                    type="number"
                    step="any"
                    value={placeForm.latitude}
                    onChange={(e) =>
                      setPlaceForm((f) => ({ ...f, latitude: e.target.value }))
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
                    value={placeForm.longitude}
                    onChange={(e) =>
                      setPlaceForm((f) => ({ ...f, longitude: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>

                {/* Click-to-Pin Mini Map */}
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-stone-700">
                    Or Click Anywhere on the Map to Drop Pin
                  </label>
                  <LocationPickerMap
                    latitude={Number(placeForm.latitude) || 13.38}
                    longitude={Number(placeForm.longitude) || 103.86}
                    onChange={(lat, lng) =>
                      setPlaceForm((f) => ({
                        ...f,
                        latitude: lat.toFixed(6),
                        longitude: lng.toFixed(6),
                      }))
                    }
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700">
                    Opening Hours *
                  </label>
                  <input
                    required
                    value={placeForm.opening_hours}
                    onChange={(e) =>
                      setPlaceForm((f) => ({
                        ...f,
                        opening_hours: e.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700">
                    Ticket / Price Info *
                  </label>
                  <input
                    required
                    value={placeForm.ticket_info}
                    onChange={(e) =>
                      setPlaceForm((f) => ({
                        ...f,
                        ticket_info: e.target.value,
                      }))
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
                    value={placeForm.short_description}
                    onChange={(e) =>
                      setPlaceForm((f) => ({
                        ...f,
                        short_description: e.target.value,
                      }))
                    }
                    placeholder="Brief overview shown on the map preview card..."
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700">
                    Full Details / History *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={placeForm.history}
                    onChange={(e) =>
                      setPlaceForm((f) => ({ ...f, history: e.target.value }))
                    }
                    placeholder="What makes this place special? Share background and details..."
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700">
                    Visitor Tips (Optional)
                  </label>
                  <input
                    value={placeForm.tips}
                    onChange={(e) =>
                      setPlaceForm((f) => ({ ...f, tips: e.target.value }))
                    }
                    placeholder="Best time to visit, dress code, parking, etc."
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-3">
                  <label className="block text-xs font-semibold text-stone-700">
                    Cover Photo (Upload to Supabase Storage or paste URL)
                  </label>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100">
                      <Camera className="h-4 w-4 text-amber-700" />
                      <span>
                        {coverFile ? coverFile.name : "Upload Photo (max 5MB)"}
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
                      value={placeForm.cover_image_url}
                      onChange={(e) =>
                        setPlaceForm((f) => ({
                          ...f,
                          cover_image_url: e.target.value,
                        }))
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
                  onClick={() => setPlaceFormOpen(false)}
                  className="rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPlace}
                  className="flex items-center gap-2 rounded-full bg-stone-950 px-5 py-2 text-sm font-semibold text-white hover:bg-stone-800 disabled:opacity-60"
                >
                  {savingPlace && <Loader2 className="h-4 w-4 animate-spin" />}
                  Submit for Review
                </button>
              </div>
            </form>
          )}

          {myPlaces.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-stone-300 bg-stone-50 p-8 text-center text-sm text-stone-500">
              You haven&apos;t added any places yet. Click{" "}
              <strong>+ Add Place</strong> above to share a Siem Reap spot!
            </div>
          ) : (
            <div className="space-y-4">
              {myPlaces.map((place) => {
                const status = place.approval_status ?? "approved";
                const catMeta = getCategoryMeta(place.category);
                return (
                  <div
                    key={place.id}
                    className="rounded-3xl border border-stone-200 bg-white p-4 shadow-xs"
                  >
                    <div className="flex flex-wrap items-start gap-4">
                      <img
                        src={place.cover_image_url}
                        alt={place.name}
                        className="h-24 w-32 rounded-2xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              status === "approved"
                                ? "bg-emerald-100 text-emerald-800"
                                : status === "rejected"
                                ? "bg-red-100 text-red-700"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {status === "approved"
                              ? "Approved (Live)"
                              : status === "rejected"
                              ? "Rejected"
                              : "Pending Admin Review"}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${catMeta.badgeClass}`}
                          >
                            {catMeta.emoji} {catMeta.label}
                          </span>
                        </div>

                        <h3 className="mt-1.5 text-base font-bold text-stone-900">
                          {place.name}
                        </h3>
                        <p className="mt-1 text-xs text-stone-600">
                          {place.short_description}
                        </p>

                        <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-stone-500">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {place.opening_hours}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Ticket className="h-3 w-3" />
                            {place.ticket_info}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {place.latitude.toFixed(4)},{" "}
                            {place.longitude.toFixed(4)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {status === "approved" && (
                          <Link
                            href={getPlaceHref(place.slug, place.category)}
                            className="inline-flex items-center gap-1 rounded-full border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-50"
                          >
                            View Live
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteMyPlace(place)}
                          className="rounded-full border border-red-200 p-2 text-red-600 hover:bg-red-50"
                          title="Delete place"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB: PROFILE */}
      {activeTab === "profile" && (
        <div className="mt-6 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-bold text-stone-900">Profile Settings</h2>
          <p className="mt-1 text-sm text-stone-600">
            Update how your name appears on your posts and comments.
          </p>

          <form onSubmit={handleSaveProfile} className="mt-5 max-w-md space-y-4">
            <div>
              <label className="block text-xs font-medium text-stone-700">
                Display Name
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your display name"
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={user.email ?? ""}
                className="mt-1 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-500"
              />
            </div>

            <div className="flex items-center gap-2 text-xs text-stone-500">
              <Calendar className="h-3.5 w-3.5" />
              <span>
                Member since {new Date(user.created_at).toLocaleDateString()}
              </span>
            </div>

            {profileMsg && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                <CheckCircle2 className="h-4 w-4" />
                {profileMsg}
              </div>
            )}
            {profileErr && (
              <p className="text-xs text-red-600">{profileErr}</p>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="flex items-center gap-2 rounded-full bg-stone-950 px-5 py-2 text-sm font-semibold text-white hover:bg-stone-800 disabled:opacity-60"
            >
              {savingProfile ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Profile
            </button>
          </form>
        </div>
      )}

      {/* TAB: COMMENT HISTORY */}
      {activeTab === "comments" && (
        <div className="mt-6 space-y-3">
          <h2 className="text-lg font-bold text-stone-900">Comment History</h2>
          {myComments.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-stone-300 bg-stone-50 p-8 text-center text-sm text-stone-500">
              You haven&apos;t written any comments yet. Explore{" "}
              <Link
                href="/temples"
                className="font-semibold text-amber-700 underline"
              >
                Temples
              </Link>{" "}
              or{" "}
              <Link
                href="/things-to-do"
                className="font-semibold text-emerald-700 underline"
              >
                Things to Do
              </Link>{" "}
              to join the conversation!
            </div>
          ) : (
            myComments.map((comment) => (
              <div
                key={comment.id}
                className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                      {comment.place_name && (
                        <Link
                          href={getPlaceHref(
                            comment.place_slug,
                            comment.place_category
                          )}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold ${
                            comment.place_category === "activity"
                              ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                              : "bg-amber-100 text-amber-800 hover:bg-amber-200"
                          }`}
                        >
                          {comment.place_name}
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      )}
                      {comment.post_title && (
                        <span>
                          on <strong>{comment.post_title}</strong>
                        </span>
                      )}
                      <span>
                        &middot; {new Date(comment.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-stone-800">
                      {comment.text}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteComment(comment.id)}
                    className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
                    title="Delete comment"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB: MY POSTS */}
      {activeTab === "posts" && (
        <div className="mt-6 space-y-4">
          <h2 className="text-lg font-bold text-stone-900">My Posts</h2>
          {myPosts.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-stone-300 bg-stone-50 p-8 text-center text-sm text-stone-500">
              You haven&apos;t published any traveler stories yet.
            </div>
          ) : (
            myPosts.map((post) => (
              <div
                key={post.id}
                className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {post.place_name && (
                        <Link
                          href={getPlaceHref(
                            post.place_slug,
                            post.place_category
                          )}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            post.place_category === "activity"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {post.place_name}
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      )}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          post.status === "published"
                            ? "bg-stone-100 text-stone-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {post.status}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-bold text-stone-900">
                      {post.title}
                    </h3>
                    <p className="text-xs text-stone-500">
                      {new Date(post.created_at).toLocaleString()}
                    </p>
                    <p className="mt-2 text-sm text-stone-700">
                      {post.content}
                    </p>

                    {post.photo_urls && post.photo_urls.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {post.photo_urls.map((url, idx) => (
                          <img
                            key={idx}
                            src={url}
                            alt={`${post.title} ${idx + 1}`}
                            className="h-16 w-16 rounded-lg object-cover"
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeletePost(post)}
                    className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
                    title="Delete post"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <div className="mt-8 flex items-center gap-1.5 text-xs text-stone-400">
        <Heart className="h-3.5 w-3.5" />
        <span>You have liked {likesGivenCount} traveler post(s).</span>
      </div>
    </div>
  );
}
