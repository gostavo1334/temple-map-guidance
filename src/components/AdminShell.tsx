"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import {
  ExternalLink,
  Flag,
  Inbox,
  Loader2,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { AuthModal } from "./AuthModal";

const NAV_ITEMS = [
  { href: "/admin", label: "Places & Temples", Icon: MapPin },
  { href: "/admin/submissions", label: "User Submissions", Icon: Inbox },
  { href: "/admin/moderation", label: "Moderation", Icon: Flag },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);

  const configured = isSupabaseConfigured();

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

    setIsAdmin(Boolean(adminRow));
    setCheckingAuth(false);
  }, []);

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

  if (!configured) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          Supabase is not configured. Add <code>NEXT_PUBLIC_SUPABASE_URL</code>{" "}
          and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{" "}
          <code>.env.local</code>.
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
          Sign in with your Supabase admin account to manage places, review user
          submissions, and moderate content.
        </p>
        <button
          onClick={() => setAuthOpen(true)}
          className="mt-6 rounded-full bg-stone-950 px-6 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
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
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-xl font-bold text-stone-900">Page Not Found</h1>
        <p className="mt-2 text-sm text-stone-600">
          You do not have permission to view this page.
        </p>
        <Link
          href="/map"
          className="mt-6 inline-block rounded-full bg-amber-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-800"
        >
          Back to Map
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full shrink-0 border-b border-stone-200 bg-stone-50/70 p-4 md:w-64 md:border-b-0 md:border-r md:p-5">
        <div className="flex items-center gap-2.5 px-2 pb-4 md:border-b md:border-stone-200">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-950 text-amber-400">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-stone-950">Admin Console</p>
            <p className="truncate text-[11px] text-stone-500">{user.email}</p>
          </div>
        </div>

        <nav className="mt-2 flex gap-1.5 overflow-x-auto md:mt-4 md:flex-col md:overflow-visible">
          {NAV_ITEMS.map(({ href, label, Icon }) => {
            const active =
              href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "bg-stone-950 text-white shadow-xs"
                    : "text-stone-600 hover:bg-stone-200/70 hover:text-stone-950"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 hidden border-t border-stone-200 pt-4 md:block">
          <Link
            href="/map"
            className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-stone-500 hover:bg-stone-200/60 hover:text-stone-900"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Live Map
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="min-w-0 flex-1 p-5 sm:p-8">{children}</div>
    </div>
  );
}
