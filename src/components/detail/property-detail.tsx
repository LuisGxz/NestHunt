"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Heart,
  Share2,
  BedDouble,
  Bath,
  Ruler,
  Trees,
  CalendarDays,
  ArrowLeft,
  Check,
  X,
} from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useFavorites } from "@/components/providers/favorites-provider";
import { useLang } from "@/components/providers/language-provider";
import { Photo } from "@/components/ui/photo";
import { Spinner } from "@/components/ui/states";
import { priceLabel, AMENITY_LABEL, PROPERTY_TYPE_LABEL } from "@/lib/listing-format";
import { formatNumber } from "@/lib/i18n";
import type { Dict } from "@/lib/i18n";
import type { PropertyDTO } from "@/lib/types";

const DetailMap = dynamic(() => import("./detail-map"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center bg-sand-100">
      <Spinner className="h-6 w-6" />
    </div>
  ),
});

export function PropertyDetail({ property }: { property: PropertyDTO }) {
  const { lang } = useLang();
  const { user } = useAuth();
  const { isFavorite, toggle } = useFavorites();
  const router = useRouter();
  const t = COPY[lang];

  const [tourOpen, setTourOpen] = useState(false);
  const fav = isFavorite(property.id);
  const [lng, lat] = property.location.coordinates;

  const gallery = property.photos.slice(0, 5);
  const extra = Math.max(0, property.photos.length - gallery.length);

  async function onFavorite() {
    if (!user) {
      router.push(`/login?from=/property/${property.id}`);
      return;
    }
    try {
      await toggle(property.id);
    } catch {
      /* reverts itself */
    }
  }

  return (
    <main className="flex-1">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Link
          href="/"
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-earth-500 transition-colors hover:text-earth-900"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.back}
        </Link>

        {/* Gallery */}
        <div className="grid h-[300px] grid-cols-4 grid-rows-2 gap-2.5 overflow-hidden rounded-3xl sm:h-[380px]">
          <Photo
            photo={gallery[0]}
            className="col-span-4 row-span-2 sm:col-span-2"
          />
          {gallery.slice(1, 5).map((p, i) => (
            <div
              key={i}
              className={`relative hidden sm:block ${i >= 2 ? "" : ""}`}
            >
              <Photo photo={p} className="h-full" />
              {i === 3 && extra > 0 && (
                <div className="absolute inset-0 grid place-items-center bg-earth-900/50 text-sm font-bold text-white">
                  +{extra} {t.photos}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
          {/* Main column */}
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="mb-1 inline-block rounded-full bg-coral-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-coral-600">
                  {property.listingType === "rent" ? t.forRent : t.forSale} ·{" "}
                  {PROPERTY_TYPE_LABEL[property.propertyType][lang]}
                </span>
                <h1 className="text-2xl font-extrabold tracking-tight">
                  {property.address.line1}
                </h1>
                <p className="text-earth-500">
                  {property.address.neighborhood}, {property.address.city},{" "}
                  {property.address.state}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={onFavorite}
                  aria-pressed={fav}
                  aria-label={fav ? t.saved : t.save}
                  className="grid h-11 w-11 place-items-center rounded-full border border-sand-200 transition-colors hover:border-coral-500 hover:text-coral-600"
                >
                  <Heart
                    className={`h-5 w-5 ${fav ? "fill-coral-500 text-coral-500" : ""}`}
                  />
                </button>
                <button
                  aria-label={t.share}
                  className="grid h-11 w-11 place-items-center rounded-full border border-sand-200 transition-colors hover:border-earth-400"
                >
                  <Share2 className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Specs */}
            <div className="my-5 flex flex-wrap gap-x-6 gap-y-3 border-y border-sand-200 py-4 text-sm font-semibold">
              <Spec icon={BedDouble} value={`${property.bedrooms}`} label={t.beds} />
              <Spec icon={Bath} value={`${property.bathrooms}`} label={t.baths} />
              <Spec
                icon={Ruler}
                value={formatNumber(property.sqft, lang)}
                label="sqft"
              />
              {property.lotAcres ? (
                <Spec
                  icon={Trees}
                  value={`${property.lotAcres}`}
                  label={t.acreLot}
                />
              ) : null}
              {property.yearBuilt ? (
                <Spec
                  icon={CalendarDays}
                  value={`${property.yearBuilt}`}
                  label={
                    property.renovatedYear
                      ? `${t.built} · ${t.renovated} ${property.renovatedYear}`
                      : t.built
                  }
                />
              ) : null}
            </div>

            <p className="leading-relaxed text-earth-700">
              {property.description}
            </p>

            {property.amenities.length > 0 && (
              <div className="mt-6">
                <h2 className="mb-3 font-extrabold">{t.amenities}</h2>
                <div className="flex flex-wrap gap-2">
                  {property.amenities.map((a) => (
                    <span
                      key={a}
                      className="flex items-center gap-1.5 rounded-full border border-sand-200 bg-white px-3 py-1.5 text-xs font-semibold"
                    >
                      <Check className="h-3.5 w-3.5 text-sage-600" />
                      {AMENITY_LABEL[a]?.[lang] ?? a}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <h2 className="mb-3 mt-8 font-extrabold">{t.neighborhood}</h2>
            <div className="nh-map-isolate h-56 overflow-hidden rounded-2xl border border-sand-200">
              <DetailMap lat={lat} lng={lng} />
            </div>
          </div>

          {/* Contact card */}
          <aside className="h-fit lg:sticky lg:top-24">
            <div className="rounded-3xl border border-sand-200 bg-white p-6 shadow-sm">
              <p className="num text-3xl font-extrabold">
                {priceLabel(property.price, property.listingType, lang)}
              </p>
              <p className="num mt-1 text-sm text-earth-500">
                ${formatNumber(Math.round(property.price / property.sqft), lang)}/sqft
              </p>

              <div className="my-5 flex items-center gap-3 border-t border-sand-100 pt-5">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-earth-900 text-sm font-bold text-white">
                  {property.agent.name
                    .split(" ")
                    .map((p) => p[0])
                    .slice(0, 2)
                    .join("")}
                </span>
                <div>
                  <p className="text-sm font-bold">{property.agent.name}</p>
                  <p className="text-xs text-earth-500">
                    {property.agent.agentTitle ?? t.agent}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setTourOpen(true)}
                className="mb-2 w-full rounded-full bg-coral-500 py-3.5 font-bold text-white transition-all hover:bg-coral-600 active:scale-[0.99]"
              >
                {t.requestTour}
              </button>
              <button
                onClick={() => setTourOpen(true)}
                className="w-full rounded-full border border-earth-900 py-3.5 font-bold transition-colors hover:bg-sand-50"
              >
                {t.askQuestion}
              </button>
              <p className="mt-4 text-center text-[11px] text-earth-400">
                {t.toursToday}
              </p>
            </div>
          </aside>
        </div>
      </div>

      {tourOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-earth-900/40 p-4"
          onClick={() => setTourOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-coral-50 text-coral-600">
              <CalendarDays className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-extrabold">{t.demoTitle}</h3>
            <p className="mt-2 text-sm text-earth-500">{t.demoBody}</p>
            <button
              onClick={() => setTourOpen(false)}
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-earth-900 px-5 py-2.5 text-sm font-semibold text-white transition-transform active:scale-[0.98]"
            >
              <X className="h-4 w-4" />
              {t.close}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

function Spec({
  icon: Icon,
  value,
  label,
}: {
  icon: typeof BedDouble;
  value: string;
  label: string;
}) {
  return (
    <span className="flex items-center gap-2">
      <Icon className="h-4 w-4 text-coral-600" />
      <span className="num">{value}</span>
      <span className="font-medium text-earth-500">{label}</span>
    </span>
  );
}

const COPY: Dict<{
  back: string;
  photos: string;
  forSale: string;
  forRent: string;
  save: string;
  saved: string;
  share: string;
  beds: string;
  baths: string;
  acreLot: string;
  built: string;
  renovated: string;
  amenities: string;
  neighborhood: string;
  agent: string;
  requestTour: string;
  askQuestion: string;
  toursToday: string;
  demoTitle: string;
  demoBody: string;
  close: string;
}> = {
  en: {
    back: "Back to search",
    photos: "photos",
    forSale: "For sale",
    forRent: "For rent",
    save: "Save",
    saved: "Saved",
    share: "Share",
    beds: "beds",
    baths: "baths",
    acreLot: "acre lot",
    built: "Built",
    renovated: "renovated",
    amenities: "Amenities",
    neighborhood: "The neighborhood",
    agent: "Listing agent",
    requestTour: "Request a tour",
    askQuestion: "Ask a question",
    toursToday: "Tours available today from 4:00 PM",
    demoTitle: "This is a demo",
    demoBody:
      "In the full product this would schedule a tour or message the agent. Feel free to keep exploring the rest of NestHunt.",
    close: "Got it",
  },
  es: {
    back: "Volver a la búsqueda",
    photos: "fotos",
    forSale: "En venta",
    forRent: "En alquiler",
    save: "Guardar",
    saved: "Guardada",
    share: "Compartir",
    beds: "habitaciones",
    baths: "baños",
    acreLot: "acres de terreno",
    built: "Construida",
    renovated: "renovada",
    amenities: "Comodidades",
    neighborhood: "La zona",
    agent: "Agente",
    requestTour: "Agendar visita",
    askQuestion: "Hacer una pregunta",
    toursToday: "Visitas disponibles hoy desde las 16:00",
    demoTitle: "Esto es una demo",
    demoBody:
      "En el producto real esto agendaría una visita o contactaría al agente. Sigue explorando NestHunt con libertad.",
    close: "Entendido",
  },
};
