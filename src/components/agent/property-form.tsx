"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Plus, Trash2, MapPin } from "lucide-react";
import { useLang } from "@/components/providers/language-provider";
import { ApiError } from "@/lib/api-client";
import { apiFetch } from "@/lib/api-client";
import { gradientFor, GRADIENT_KEYS } from "@/lib/gradients";
import { AMENITY_LABEL, PROPERTY_TYPE_LABEL } from "@/lib/listing-format";
import { Spinner } from "@/components/ui/states";
import { AMENITIES, PROPERTY_TYPES } from "@/lib/types";
import type { Dict } from "@/lib/i18n";
import type { PropertyDTO, ListingType, PropertyType, Amenity } from "@/lib/types";

const LocationPicker = dynamic(() => import("./location-picker"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center bg-sand-100">
      <Spinner className="h-6 w-6" />
    </div>
  ),
});

interface FormState {
  title: string;
  description: string;
  price: string;
  listingType: ListingType;
  propertyType: PropertyType;
  bedrooms: string;
  bathrooms: string;
  sqft: string;
  lotAcres: string;
  yearBuilt: string;
  line1: string;
  neighborhood: string;
  city: string;
  state: string;
  zip: string;
  lat: number;
  lng: number;
  amenities: Amenity[];
  photos: { gradient: string; label: string }[];
  status: "published" | "draft";
}

function initialState(p?: PropertyDTO): FormState {
  if (p) {
    return {
      title: p.title,
      description: p.description,
      price: String(p.price),
      listingType: p.listingType,
      propertyType: p.propertyType,
      bedrooms: String(p.bedrooms),
      bathrooms: String(p.bathrooms),
      sqft: String(p.sqft),
      lotAcres: p.lotAcres ? String(p.lotAcres) : "",
      yearBuilt: p.yearBuilt ? String(p.yearBuilt) : "",
      line1: p.address.line1,
      neighborhood: p.address.neighborhood,
      city: p.address.city,
      state: p.address.state,
      zip: p.address.zip,
      lat: p.location.coordinates[1],
      lng: p.location.coordinates[0],
      amenities: p.amenities,
      photos: p.photos.length ? p.photos : [],
      status: p.status,
    };
  }
  return {
    title: "",
    description: "",
    price: "",
    listingType: "sale",
    propertyType: "house",
    bedrooms: "3",
    bathrooms: "2",
    sqft: "",
    lotAcres: "",
    yearBuilt: "",
    line1: "",
    neighborhood: "",
    city: "Asheville",
    state: "NC",
    zip: "",
    lat: 35.5951,
    lng: -82.5515,
    amenities: [],
    photos: [{ gradient: "facade", label: "front exterior" }],
    status: "published",
  };
}

export function PropertyForm({ initial }: { initial?: PropertyDTO }) {
  const { lang } = useLang();
  const router = useRouter();
  const t = COPY[lang];
  const [s, setS] = useState<FormState>(() => initialState(initial));
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  const set = (patch: Partial<FormState>) => setS((prev) => ({ ...prev, ...patch }));
  const err = (k: string) => fields[k];

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setFields({});

    const payload = {
      title: s.title.trim(),
      description: s.description.trim(),
      price: Number(s.price),
      listingType: s.listingType,
      propertyType: s.propertyType,
      bedrooms: Number(s.bedrooms),
      bathrooms: Number(s.bathrooms),
      sqft: Number(s.sqft),
      lotAcres: s.lotAcres ? Number(s.lotAcres) : undefined,
      yearBuilt: s.yearBuilt ? Number(s.yearBuilt) : undefined,
      address: {
        line1: s.line1.trim(),
        neighborhood: s.neighborhood.trim(),
        city: s.city.trim(),
        state: s.state.trim(),
        zip: s.zip.trim(),
      },
      lat: s.lat,
      lng: s.lng,
      amenities: s.amenities,
      photos: s.photos.filter((p) => p.label.trim()),
      status: s.status,
    };

    try {
      if (initial) {
        await apiFetch(`/api/properties/${initial.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/api/properties", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      router.push("/agent");
      router.refresh();
    } catch (e2) {
      if (e2 instanceof ApiError) {
        setFormError(e2.message);
        if (e2.fields) setFields(e2.fields);
      } else {
        setFormError(t.genericError);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8" noValidate>
      {formError && (
        <p role="alert" className="rounded-2xl bg-coral-50 px-4 py-3 text-sm font-medium text-coral-600">
          {formError}
        </p>
      )}

      {/* Basics */}
      <Section title={t.basics}>
        <Text label={t.title_} value={s.title} onChange={(v) => set({ title: v })} error={err("title")} placeholder={t.titlePh} />
        <Area label={t.description} value={s.description} onChange={(v) => set({ description: v })} error={err("description")} placeholder={t.descPh} />
        <div className="grid grid-cols-2 gap-4">
          <SelectField label={t.listingType} value={s.listingType} onChange={(v) => set({ listingType: v as ListingType })} options={[["sale", t.forSale], ["rent", t.forRent]]} />
          <SelectField label={t.type} value={s.propertyType} onChange={(v) => set({ propertyType: v as PropertyType })} options={PROPERTY_TYPES.map((pt) => [pt, PROPERTY_TYPE_LABEL[pt][lang]])} />
        </div>
      </Section>

      {/* Numbers */}
      <Section title={t.details}>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Num label={`${t.price} ($)`} value={s.price} onChange={(v) => set({ price: v })} error={err("price")} />
          <Num label={t.beds} value={s.bedrooms} onChange={(v) => set({ bedrooms: v })} error={err("bedrooms")} />
          <Num label={t.baths} value={s.bathrooms} onChange={(v) => set({ bathrooms: v })} error={err("bathrooms")} />
          <Num label="sqft" value={s.sqft} onChange={(v) => set({ sqft: v })} error={err("sqft")} />
          <Num label={t.lotAcres} value={s.lotAcres} onChange={(v) => set({ lotAcres: v })} error={err("lotAcres")} />
          <Num label={t.yearBuilt} value={s.yearBuilt} onChange={(v) => set({ yearBuilt: v })} error={err("yearBuilt")} />
        </div>
      </Section>

      {/* Address + location */}
      <Section title={t.location}>
        <Text label={t.street} value={s.line1} onChange={(v) => set({ line1: v })} error={err("address.line1")} placeholder="28 Birchwood Ln" />
        <div className="grid grid-cols-2 gap-4">
          <Text label={t.neighborhood} value={s.neighborhood} onChange={(v) => set({ neighborhood: v })} error={err("address.neighborhood")} placeholder="Montford" />
          <Text label={t.city} value={s.city} onChange={(v) => set({ city: v })} error={err("address.city")} />
          <Text label={t.stateLbl} value={s.state} onChange={(v) => set({ state: v })} error={err("address.state")} />
          <Text label={t.zip} value={s.zip} onChange={(v) => set({ zip: v })} error={err("address.zip")} placeholder="28801" />
        </div>
        <div>
          <p className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold">
            <MapPin className="h-4 w-4 text-coral-600" />
            {t.pinMap}
          </p>
          <div className="nh-map-isolate h-64 overflow-hidden rounded-2xl border border-sand-200">
            <LocationPicker lat={s.lat} lng={s.lng} onPick={(lat, lng) => set({ lat, lng })} />
          </div>
          <p className="num mt-1.5 text-xs text-earth-400">
            {s.lat.toFixed(5)}, {s.lng.toFixed(5)}
          </p>
        </div>
      </Section>

      {/* Amenities */}
      <Section title={t.amenities}>
        <div className="flex flex-wrap gap-2">
          {AMENITIES.map((a) => {
            const on = s.amenities.includes(a);
            return (
              <button
                key={a}
                type="button"
                onClick={() =>
                  set({
                    amenities: on
                      ? s.amenities.filter((x) => x !== a)
                      : [...s.amenities, a],
                  })
                }
                className={`rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors ${
                  on ? "border-earth-900 bg-earth-900 text-white" : "border-sand-200 bg-white hover:border-earth-400"
                }`}
              >
                {AMENITY_LABEL[a][lang]}
              </button>
            );
          })}
        </div>
      </Section>

      {/* Photos */}
      <Section title={t.photos}>
        <div className="space-y-3">
          {s.photos.map((ph, i) => (
            <div key={i} className="flex items-center gap-3">
              <span
                className="h-12 w-16 shrink-0 rounded-xl"
                style={{ background: gradientFor(ph.gradient) }}
              />
              <select
                value={ph.gradient}
                onChange={(e) => {
                  const photos = [...s.photos];
                  photos[i] = { ...photos[i], gradient: e.target.value };
                  set({ photos });
                }}
                className="rounded-xl border border-sand-200 px-2 py-2 text-sm focus:border-coral-500 focus:outline-none"
              >
                {GRADIENT_KEYS.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
              <input
                value={ph.label}
                onChange={(e) => {
                  const photos = [...s.photos];
                  photos[i] = { ...photos[i], label: e.target.value };
                  set({ photos });
                }}
                placeholder={t.photoLabel}
                className="flex-1 rounded-xl border border-sand-200 px-3 py-2 text-sm focus:border-coral-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => set({ photos: s.photos.filter((_, j) => j !== i) })}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-earth-400 transition-colors hover:bg-coral-50 hover:text-coral-600"
                aria-label={t.removePhoto}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              set({
                photos: [
                  ...s.photos,
                  { gradient: GRADIENT_KEYS[s.photos.length % GRADIENT_KEYS.length], label: "" },
                ],
              })
            }
            className="flex items-center gap-1.5 rounded-full border border-dashed border-sand-200 px-4 py-2 text-sm font-semibold text-earth-500 transition-colors hover:border-earth-400 hover:text-earth-900"
          >
            <Plus className="h-4 w-4" />
            {t.addPhoto}
          </button>
        </div>
      </Section>

      {/* Status + submit */}
      <div className="flex flex-col gap-4 border-t border-sand-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={s.status === "published"}
            onChange={(e) => set({ status: e.target.checked ? "published" : "draft" })}
            className="h-4 w-4 accent-coral-500"
          />
          {t.publishNow}
          <span className="text-xs font-normal text-earth-400">{t.publishHint}</span>
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="flex items-center justify-center gap-2 rounded-full bg-coral-500 px-8 py-3 font-bold text-white transition-all hover:bg-coral-600 active:scale-[0.99] disabled:opacity-70"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {initial ? t.saveChanges : t.publish}
        </button>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-sand-200 bg-white p-5 sm:p-6">
      <h2 className="mb-4 font-extrabold">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Text({ label, value, onChange, error, placeholder }: { label: string; value: string; onChange: (v: string) => void; error?: string; placeholder?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={fieldCls(error)} />
      {error && <span className="mt-1 block text-xs font-medium text-coral-600">{error}</span>}
    </label>
  );
}

function Num({ label, value, onChange, error }: { label: string; value: string; onChange: (v: string) => void; error?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <input type="number" inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} className={`num ${fieldCls(error)}`} />
      {error && <span className="mt-1 block text-xs font-medium text-coral-600">{error}</span>}
    </label>
  );
}

function Area({ label, value, onChange, error, placeholder }: { label: string; value: string; onChange: (v: string) => void; error?: string; placeholder?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={4} className={fieldCls(error)} />
      {error && <span className="mt-1 block text-xs font-medium text-coral-600">{error}</span>}
    </label>
  );
}

function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={fieldCls()}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
    </label>
  );
}

function fieldCls(error?: string): string {
  return `w-full rounded-2xl border bg-white px-3.5 py-2.5 text-sm transition-colors focus:outline-none ${
    error ? "border-coral-500" : "border-sand-200 focus:border-coral-500"
  }`;
}

const COPY: Dict<{
  basics: string; details: string; location: string; amenities: string; photos: string;
  title_: string; titlePh: string; description: string; descPh: string;
  listingType: string; type: string; forSale: string; forRent: string;
  price: string; beds: string; baths: string; lotAcres: string; yearBuilt: string;
  street: string; neighborhood: string; city: string; stateLbl: string; zip: string;
  pinMap: string; photoLabel: string; addPhoto: string; removePhoto: string;
  publishNow: string; publishHint: string; publish: string; saveChanges: string; genericError: string;
}> = {
  en: {
    basics: "Basics", details: "Details", location: "Location", amenities: "Amenities", photos: "Photos",
    title_: "Listing title", titlePh: "Renovated craftsman in Montford", description: "Description", descPh: "Describe the home, neighborhood, and what makes it special…",
    listingType: "Listing", type: "Property type", forSale: "For sale", forRent: "For rent",
    price: "Price", beds: "Beds", baths: "Baths", lotAcres: "Lot (acres)", yearBuilt: "Year built",
    street: "Street address", neighborhood: "Neighborhood", city: "City", stateLbl: "State", zip: "ZIP",
    pinMap: "Drop the pin on the map (click or drag)", photoLabel: "Caption, e.g. front porch", addPhoto: "Add photo", removePhoto: "Remove photo",
    publishNow: "Publish now", publishHint: "(uncheck to save as draft)", publish: "Publish listing", saveChanges: "Save changes", genericError: "Something went wrong. Please try again.",
  },
  es: {
    basics: "Básicos", details: "Detalles", location: "Ubicación", amenities: "Comodidades", photos: "Fotos",
    title_: "Título", titlePh: "Craftsman renovado en Montford", description: "Descripción", descPh: "Describe la casa, la zona y qué la hace especial…",
    listingType: "Operación", type: "Tipo", forSale: "En venta", forRent: "En alquiler",
    price: "Precio", beds: "Hab.", baths: "Baños", lotAcres: "Terreno (acres)", yearBuilt: "Año",
    street: "Dirección", neighborhood: "Barrio", city: "Ciudad", stateLbl: "Estado", zip: "Código postal",
    pinMap: "Coloca el pin en el mapa (clic o arrastra)", photoLabel: "Texto, ej. porche", addPhoto: "Añadir foto", removePhoto: "Quitar foto",
    publishNow: "Publicar ahora", publishHint: "(desmarca para guardar como borrador)", publish: "Publicar propiedad", saveChanges: "Guardar cambios", genericError: "Algo salió mal. Inténtalo de nuevo.",
  },
};
