"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Flag,
  Loader2,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { deleteTravelerPhotoByUrl } from "@/lib/storage";
import type { Post } from "@/types/database";

interface ReportRow {
  id: string;
  target_type: "post" | "comment";
  target_id: string;
  reporter_id: string;
  reason: string;
  created_at: string;
}

export function AdminModeration() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadModerationData = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const [{ data: postRows }, { data: reportRows }] = await Promise.all([
      supabase
        .from("posts")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("reports")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    setPosts((postRows as Post[]) ?? []);
    setReports((reportRows as ReportRow[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadModerationData();
  }, [loadModerationData]);

  async function handleTogglePostStatus(post: Post) {
    const supabase = createClient();
    if (!supabase) return;
    const nextStatus = post.status === "published" ? "hidden" : "published";
    await supabase
      .from("posts")
      .update({ status: nextStatus })
      .eq("id", post.id);
    setStatusMsg(`Post "${post.title}" is now ${nextStatus}.`);
    await loadModerationData();
  }

  async function handleDeletePost(post: Post) {
    if (!confirm(`Permanently delete post "${post.title}"?`)) return;
    const supabase = createClient();
    if (!supabase) return;

    for (const url of post.photo_urls ?? []) {
      await deleteTravelerPhotoByUrl(url);
    }
    await supabase.from("posts").delete().eq("id", post.id);
    setStatusMsg(`Deleted post "${post.title}".`);
    await loadModerationData();
  }

  async function handleDismissReport(reportId: string) {
    const supabase = createClient();
    if (!supabase) return;
    await supabase.from("reports").delete().eq("id", reportId);
    setStatusMsg("Report dismissed.");
    await loadModerationData();
  }

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-stone-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading moderation queue...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-stone-950">Moderation</h1>
        <p className="mt-1 text-sm text-stone-600">
          Review user reports and publish, hide, or remove traveler blog posts.
        </p>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* User Reports */}
      <section>
        <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900">
          <Flag className="h-5 w-5 text-amber-700" />
          User Reports ({reports.length})
        </h2>
        {reports.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-6 text-center text-sm text-stone-500">
            No open reports right now.
          </div>
        ) : (
          <div className="mt-3 space-y-2.5">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs"
              >
                <div>
                  <span className="font-bold uppercase text-amber-800">
                    {rep.target_type}
                  </span>{" "}
                  &middot; ID: <code>{rep.target_id}</code>
                  <p className="mt-1 text-stone-700">{rep.reason}</p>
                </div>
                <button
                  onClick={() => handleDismissReport(rep.id)}
                  className="rounded-full bg-white px-4 py-1.5 font-semibold text-stone-800 shadow-xs hover:bg-stone-100"
                >
                  Dismiss Report
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Traveler Posts */}
      <section>
        <h2 className="text-lg font-bold text-stone-900">
          All Traveler Posts ({posts.length})
        </h2>
        {posts.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-6 text-center text-sm text-stone-500">
            No traveler posts yet.
          </div>
        ) : (
          <div className="mt-3 space-y-3">
            {posts.map((post) => (
              <div
                key={post.id}
                className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-stone-900">{post.title}</h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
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
                  <p className="mt-2 text-sm text-stone-700">{post.content}</p>
                  {post.photo_urls && post.photo_urls.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {post.photo_urls.map((url, idx) => (
                        <img
                          key={idx}
                          src={url}
                          alt={`${post.title} ${idx + 1}`}
                          className="h-14 w-14 rounded-lg object-cover"
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleTogglePostStatus(post)}
                    className="flex items-center gap-1.5 rounded-full border border-stone-300 px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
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
                    className="flex items-center gap-1.5 rounded-full border border-red-200 px-3.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
