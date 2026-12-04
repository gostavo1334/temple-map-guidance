"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Globe,
  LogIn,
  LogOut,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { LOCALE_LABELS, type Locale } from "@/lib/i18n";
import { useLanguage } from "./LanguageProvider";
import { AuthModal } from "./AuthModal";

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { locale, setLocale, t } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    async function checkAdmin(currentUser: User | null) {
      if (!currentUser || !supabase) {
        setIsAdmin(false);
        return;
      }
      const { data } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", currentUser.id)
        .maybeSingle();
      setIsAdmin(Boolean(data));
    }

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      checkAdmin(data.user);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      checkAdmin(nextUser);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleSignOut() {
    const supabase = createClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
  }

  const transparentMode = isHome && !scrolled;

  return (
    <>
      <header
        className={`${
          isHome ? "fixed inset-x-0 top-0" : "sticky top-0"
        } z-40 transition-all duration-300 ${
          transparentMode
            ? "bg-transparent text-white"
            : "border-b border-stone-200/80 bg-white/95 text-stone-900 shadow-xs backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link
            href="/"
            className={`text-base font-semibold tracking-tight transition sm:text-lg ${
              transparentMode ? "text-white" : "text-stone-950"
            }`}
          >
            Siem Reap Guide
          </Link>

          <nav className="flex items-center gap-3 sm:gap-6">
            <Link
              href="/map"
              className={`hidden text-sm font-medium transition sm:inline ${
                transparentMode
                  ? "text-white/85 hover:text-white"
                  : "text-stone-600 hover:text-stone-950"
              }`}
            >
              {t.exploreMap}
            </Link>
            <Link
              href="/temples"
              className={`hidden text-sm font-medium transition md:inline ${
                transparentMode
                  ? "text-white/85 hover:text-white"
                  : "text-stone-600 hover:text-stone-950"
              }`}
            >
              {t.templesList}
            </Link>
            <Link
              href="/things-to-do"
              className={`hidden text-sm font-medium transition md:inline ${
                transparentMode
                  ? "text-white/85 hover:text-white"
                  : "text-stone-600 hover:text-stone-950"
              }`}
            >
              Things to Do
            </Link>

            <div
              className={`flex items-center gap-1 rounded-full border px-2.5 py-1 transition ${
                transparentMode
                  ? "border-white/30 bg-black/20 text-white backdrop-blur-xs"
                  : "border-stone-200 bg-stone-50 text-stone-700"
              }`}
            >
              <Globe className="h-3.5 w-3.5 opacity-80" />
              <select
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                aria-label="Language"
                className="bg-transparent text-xs font-medium focus:outline-none"
              >
                {Object.entries(LOCALE_LABELS).map(([code, label]) => (
                  <option key={code} value={code} className="text-stone-900">
                    {label}
                  </option>
                ))}
              </select>
            </div>

            {user ? (
              <div className="flex items-center gap-2">
                {isAdmin && (
                  <Link
                    href="/admin"
                    className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      transparentMode
                        ? "bg-white/20 text-white backdrop-blur-xs hover:bg-white/30"
                        : "bg-stone-950 text-white hover:bg-stone-800"
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
                    <span className="hidden sm:inline">Admin</span>
                  </Link>
                )}
                <Link
                  href="/profile"
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    transparentMode
                      ? "bg-white text-stone-950 hover:bg-stone-100"
                      : "border border-stone-200 bg-stone-100 text-stone-900 hover:bg-stone-200"
                  }`}
                >
                  <UserIcon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Profile</span>
                </Link>
                <button
                  onClick={handleSignOut}
                  className={`flex items-center gap-1 rounded-full p-2 text-xs font-medium transition ${
                    transparentMode
                      ? "text-white/80 hover:bg-white/15 hover:text-white"
                      : "text-stone-500 hover:bg-stone-100 hover:text-stone-900"
                  }`}
                  title={t.signOut}
                  aria-label={t.signOut}
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className={`flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold transition ${
                  transparentMode
                    ? "bg-white text-stone-950 shadow-sm hover:bg-stone-100"
                    : "bg-stone-950 text-white hover:bg-stone-800"
                }`}
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>{t.signIn}</span>
              </button>
            )}
          </nav>
        </div>
      </header>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
