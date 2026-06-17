"use client";

import { Suspense } from "react";
import Link from "next/link";
import { Home, Search, Heart, Building2, Lightbulb } from "lucide-react";
import { AuthForm } from "@/components/auth/auth-form";
import { useCopy } from "@/components/providers/language-provider";
import { Spinner } from "@/components/ui/states";
import type { Dict } from "@/lib/i18n";

export default function LoginPage() {
  const t = useCopy(COPY);
  return (
    <main className="flex-1">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:py-16">
        {/* Orienting panel */}
        <section className="order-2 lg:order-1">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-coral-50 px-3 py-1.5 text-xs font-bold text-coral-600">
            <Home className="h-3.5 w-3.5" />
            {t.tag}
          </div>
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight">
            {t.title}
          </h1>
          <p className="mt-3 text-earth-500">{t.lead}</p>

          <ul className="mt-7 space-y-4">
            <Role
              icon={<Heart className="h-5 w-5" />}
              title={t.buyerTitle}
              body={t.buyerBody}
            />
            <Role
              icon={<Building2 className="h-5 w-5" />}
              title={t.agentTitle}
              body={t.agentBody}
            />
          </ul>

          <div className="mt-7 flex items-start gap-3 rounded-2xl border border-sand-200 bg-white p-4">
            <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-coral-500" />
            <p className="text-sm text-earth-700">
              <span className="font-bold">{t.ahaTitle}</span> {t.ahaBody}
            </p>
          </div>

          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-earth-500 transition-colors hover:text-earth-900"
          >
            <Search className="h-4 w-4" />
            {t.browse}
          </Link>
        </section>

        {/* Form */}
        <section className="order-1 lg:order-2">
          <div className="rounded-3xl border border-sand-200 bg-white p-6 shadow-sm sm:p-8">
            <Suspense
              fallback={
                <div className="grid h-72 place-items-center">
                  <Spinner className="h-6 w-6" />
                </div>
              }
            >
              <AuthForm />
            </Suspense>
          </div>
        </section>
      </div>
    </main>
  );
}

function Role({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <li className="flex gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-sand-100 text-coral-600">
        {icon}
      </span>
      <div>
        <p className="font-bold">{title}</p>
        <p className="text-sm text-earth-500">{body}</p>
      </div>
    </li>
  );
}

const COPY: Dict<{
  tag: string;
  title: string;
  lead: string;
  buyerTitle: string;
  buyerBody: string;
  agentTitle: string;
  agentBody: string;
  ahaTitle: string;
  ahaBody: string;
  browse: string;
}> = {
  en: {
    tag: "Welcome to NestHunt",
    title: "Find your next home on the map.",
    lead: "Sign in to save homes you love and — as an agent — publish your own listings. Browsing is open to everyone, no account needed.",
    buyerTitle: "Home buyer",
    buyerBody: "Search on the map, filter by price/beds/type, and save favorites.",
    agentTitle: "Agent",
    agentBody: "Publish listings with a map location and manage them from your dashboard.",
    ahaTitle: "Best way to feel it:",
    ahaBody:
      "open two tabs — publish a listing as the agent, then find it on the map as a buyer and save it.",
    browse: "Skip — just browse listings",
  },
  es: {
    tag: "Bienvenido a NestHunt",
    title: "Encuentra tu próxima casa en el mapa.",
    lead: "Entra para guardar las casas que te gusten y —como agente— publicar tus propias propiedades. Explorar es libre, sin cuenta.",
    buyerTitle: "Comprador",
    buyerBody: "Busca en el mapa, filtra por precio/habitaciones/tipo y guarda favoritos.",
    agentTitle: "Agente",
    agentBody: "Publica propiedades con ubicación en el mapa y gestiónalas desde tu panel.",
    ahaTitle: "La mejor forma de vivirlo:",
    ahaBody:
      "abre dos pestañas — publica una propiedad como agente y luego encuéntrala en el mapa como comprador y guárdala.",
    browse: "Saltar — solo explorar",
  },
};
