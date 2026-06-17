"use client";

import Link from "next/link";
import { useState } from "react";
import { Home, Heart, LogOut, Building2, ChevronDown } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useCopy } from "@/components/providers/language-provider";
import { LangToggle } from "@/components/ui/lang-toggle";
import { RoleBadge } from "@/components/layout/role-badge";
import type { Dict } from "@/lib/i18n";

const COPY: Dict<{
  saved: string;
  about: string;
  myListings: string;
  signIn: string;
  signOut: string;
  agent: string;
  buyer: string;
}> = {
  en: {
    saved: "Saved",
    about: "About",
    myListings: "My listings",
    signIn: "Sign in",
    signOut: "Sign out",
    agent: "Agent",
    buyer: "Buyer",
  },
  es: {
    saved: "Guardados",
    about: "Acerca de",
    myListings: "Mis propiedades",
    signIn: "Entrar",
    signOut: "Salir",
    agent: "Agente",
    buyer: "Comprador",
  },
};

function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function Header() {
  const { user, logout } = useAuth();
  const t = useCopy(COPY);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-sand-200 bg-sand-50/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-coral-500 shadow-sm shadow-coral-500/30">
            <Home className="h-4 w-4 text-white" strokeWidth={2.4} />
          </span>
          <span className="text-lg font-extrabold tracking-tight">NestHunt</span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          {user?.role === "agent" && (
            <Link
              href="/agent"
              className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-earth-700 transition-colors hover:text-earth-900 sm:flex"
            >
              <Building2 className="h-4 w-4" />
              {t.myListings}
            </Link>
          )}
          <Link
            href="/saved"
            className="flex items-center gap-1.5 rounded-full border border-sand-200 bg-white px-3 py-2 text-sm font-semibold transition-colors hover:border-earth-400"
          >
            <Heart className="h-4 w-4" />
            <span className="hidden sm:inline">{t.saved}</span>
          </Link>
          <Link
            href="/about"
            className="hidden rounded-full px-3 py-2 text-sm font-semibold text-earth-700 transition-colors hover:text-earth-900 sm:block"
          >
            {t.about}
          </Link>

          <RoleBadge />
          <LangToggle />

          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-1.5 rounded-full p-0.5 pr-2 transition-colors hover:bg-sand-100"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
              >
                <span className="grid h-9 w-9 place-items-center rounded-full bg-sage-600 text-xs font-bold text-white">
                  {initials(user.name)}
                </span>
                <ChevronDown className="h-4 w-4 text-earth-500" />
              </button>
              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setMenuOpen(false)}
                    aria-hidden
                  />
                  <div className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-xl">
                    <div className="border-b border-sand-100 px-4 py-3">
                      <p className="truncate text-sm font-bold">{user.name}</p>
                      <p className="truncate text-xs text-earth-500">
                        {user.email}
                      </p>
                      <span className="mt-1.5 inline-block rounded-full bg-coral-50 px-2 py-0.5 text-[11px] font-bold text-coral-600">
                        {user.role === "agent" ? t.agent : t.buyer}
                      </span>
                    </div>
                    {user.role === "agent" && (
                      <Link
                        href="/agent"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-sand-50 sm:hidden"
                      >
                        <Building2 className="h-4 w-4" />
                        {t.myListings}
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        void logout();
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-sm font-semibold text-earth-700 transition-colors hover:bg-sand-50"
                    >
                      <LogOut className="h-4 w-4" />
                      {t.signOut}
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-earth-900 px-4 py-2 text-sm font-bold text-white transition-all hover:bg-earth-700 active:scale-[0.98]"
            >
              {t.signIn}
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
