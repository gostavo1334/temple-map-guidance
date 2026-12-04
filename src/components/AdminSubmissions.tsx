"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  Ticket,
  Trash2,
  XCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  deleteTempleMediaByUrl,
  deleteTravelerPhotoByUrl,
} from "@/lib/storage";
import { getCategoryMeta } from "@/lib/categories";
import type { ApprovalStatus, Temple } from "@/types/database";

export function AdminSubmissions() {
  const [submissions, setSubmissions] = useState<Temple[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | ApprovalStatus>(
    "pending"
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadSubmissions = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data } = await supabase
      .from("temples")
      .select("*")
      .not("created_by", "is", null)
      .order("created_at", { ascending: false });

    setSubmissions((data as Temple[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadSubmissions();
  }, [loadSubmissions]);

  async function handleUpdateStatus(
    place: Temple,
    nextStatus: ApprovalStatus
  ) {
    const supabase = createClient();
    if (!supabase) return;

    setBusyId(place.id);
    setStatusMsg(null);
    await supabase
      .from("temples")
      .update({ approval_status: nextStatus })
      .eq("id", place.id);

    await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
    setStatusMsg(`"${place.name}" marked as ${nextStatus.toUpperCase()}.`);
    await loadSubmissions();
    setBusyId(null);
  }

  async function handleDelete(place: Temple) {
    if (!confirm(`Permanently delete user submission "${place.name}"?`)) return;
    const supabase = createClient();
    if (!supabase) return;

    setBusyId(place.id);
    await deleteTravelerPhotoByUrl(place.cover_image_url);
    await deleteTempleMediaByUrl(place.cover_image_url);
    await supabase.from("temples").delete().eq("id", place.id);
    await fetch("/api/revalidate", { method: "POST" }).catch(() => {});
    setStatusMsg(`Deleted "${place.name}".`);
    await loadSubmissions();
    setBusyId(null);
  }

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-stone-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading user submissions...
      </div>
    );
  }

  const pendingCount = submissions.filter(
    (s) => (s.approval_status ?? "approved") === "pending"
  ).length;
  const approvedCount = submissions.filter(
    (s) => (s.approval_status ?? "approved") === "approved"
  ).length;
  const rejectedCount = submissions.filter(
    (s) => s.approval_status === "rejected"
  ).length;

  const visible = submissions.filter((s) =>
    statusFilter === "all"
      ? true
      : (s.approval_status ?? "approved") === statusFilter
  );

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-950">
            User Submissions
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Review, approve, reject, or delete places submitted by travelers.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "pending", label: `Pending (${pendingCount})` },
              { id: "approved", label: `Approved (${approvedCount})` },
              { id: "rejected", label: `Rejected (${rejectedCount})` },
              { id: "all", label: `All (${submissions.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab.id
                  ? "bg-stone-950 text-white"
                  : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {statusMsg && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          <span>{statusMsg}</span>
        </div>
      )}

      <div className="mt-6 space-y-4">
        {visible.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-stone-300 bg-stone-50 p-10 text-center text-sm text-stone-500">
            No {statusFilter === "all" ? "" : statusFilter} user submissions
            found.
          </div>
        ) : (
          visible.map((place) => {
            const status = place.approval_status ?? "approved";
            const catMeta = getCategoryMeta(place.category);
            const isBusy = busyId === place.id;
            return (
              <div
                key={place.id}
                className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start gap-5">
                  <img
                    src={place.cover_image_url}
                    alt={place.name}
                    className="h-28 w-40 rounded-2xl object-cover"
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
                        {status.toUpperCase()}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${catMeta.badgeClass}`}
                      >
                        {catMeta.emoji} {catMeta.label}
                      </span>
                      {place.submitted_by_email && (
                        <span className="inline-flex items-center gap-1 text-xs text-stone-500">
                          <Mail className="h-3 w-3" />
                          {place.submitted_by_email}
                        </span>
                      )}
                    </div>

                    <h2 className="mt-2 text-lg font-bold text-stone-900">
                      {place.name}
                    </h2>
                    <p className="mt-1 text-sm text-stone-700">
                      {place.short_description}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-stone-500">
                      {place.history}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {place.opening_hours}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Ticket className="h-3.5 w-3.5" />
                        {place.ticket_info}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {place.latitude.toFixed(5)},{" "}
                        {place.longitude.toFixed(5)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {status !== "approved" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleUpdateStatus(place, "approved")}
                        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve
                      </button>
                    )}
                    {status !== "rejected" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleUpdateStatus(place, "rejected")}
                        className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(place)}
                      className="rounded-full border border-red-200 p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                      title="Delete submission"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
