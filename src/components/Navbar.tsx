"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Compass, Globe, LogIn, LogOut, MapPin } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { LOCALE_LABELS, type Locale } from "@/lib/i18n";
import { useLanguage } from "./LanguageProvider";
import { AuthModal } from "./AuthModal";

export function Navbar() {
  const { locale, setLocale, t } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleSignOut() {
    const supabase = createClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-700 text-white">
              <Compass className="h-5 w-5" />
            </span>
            <span className="text-sm font-bold tracking-tight text-stone-900 sm:text-base">
              {t.appName}
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/"
              className="hidden items-center gap-1 text-sm font-medium text-stone-700 hover:text-amber-700 sm:flex"
            >
              <MapPin className="h-4 w-4" />
              {t.exploreMap}
            </Link>
            <Link
              href="/temples"
              className="text-sm font-medium text-stone-700 hover:text-amber-700"
            >
              {t.templesList}
            </Link>
            <Link
              href="/admin"
              className="text-sm font-medium text-stone-700 hover:text-amber-700"
            >
              Admin
            </Link>

            <div className="flex items-center gap-1 rounded-lg border border-stone-200 px-2 py-1">
              <Globe className="h-3.5 w-3.5 text-stone-500" />
              <select
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                aria-label="Language"
                className="bg-transparent text-xs font-medium text-stone-700 focus:outline-none"
              >
                {Object.entries(LOCALE_LABELS).map(([code, label]) => (
                  <option key={code} value={code}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            {user ? (
              <button
                onClick={handleSignOut}
                className="flex items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.signOut}</span>
              </button>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="flex items-center gap-1.5 rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800"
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
