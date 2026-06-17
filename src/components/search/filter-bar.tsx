"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useLang } from "@/components/providers/language-provider";
import { FilterPopover } from "./filter-popover";
import {
  PROPERTY_TYPE_LABEL,
  AMENITY_LABEL,
  priceLabel,
} from "@/lib/listing-format";
import { AMENITIES, PROPERTY_TYPES, type PropertyType } from "@/lib/types";
import {
  type SearchFilters,
  activeFilterCount,
  EMPTY_FILTERS,
} from "@/lib/search-filters";
import type { Dict } from "@/lib/i18n";

interface FilterBarProps {
  filters: SearchFilters;
  onChange: (next: SearchFilters) => void;
  resultCount: number;
}

const BED_OPTIONS = [1, 2, 3, 4, 5];

const COPY: Dict<{
  homes: string;
  buy: string;
  rent: string;
  all: string;
  price: string;
  beds: string;
  type: string;
  more: string;
  any: string;
  min: string;
  max: string;
  clear: string;
  apply: string;
  plus: string;
}> = {
  en: {
    homes: "homes",
    buy: "Buy",
    rent: "Rent",
    all: "All",
    price: "Price",
    beds: "Beds",
    type: "Type",
    more: "Amenities",
    any: "Any",
    min: "Min",
    max: "Max",
    clear: "Clear all",
    apply: "Apply",
    plus: "+",
  },
  es: {
    homes: "propiedades",
    buy: "Comprar",
    rent: "Alquilar",
    all: "Todo",
    price: "Precio",
    beds: "Hab.",
    type: "Tipo",
    more: "Comodidades",
    any: "Cualquiera",
    min: "Mín",
    max: "Máx",
    clear: "Limpiar",
    apply: "Aplicar",
    plus: "+",
  },
};

export function FilterBar({ filters, onChange, resultCount }: FilterBarProps) {
  const { lang } = useLang();
  const t = COPY[lang];
  const count = activeFilterCount(filters);

  const set = (patch: Partial<SearchFilters>) =>
    onChange({ ...filters, ...patch });

  const priceText =
    filters.minPrice || filters.maxPrice
      ? `${filters.minPrice ? priceLabel(filters.minPrice, "sale", lang) : t.min}–${filters.maxPrice ? priceLabel(filters.maxPrice, "sale", lang) : t.max}`
      : t.price;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-sm font-bold">
        <span className="num">{resultCount}</span>{" "}
        <span className="text-earth-500">{t.homes}</span>
      </span>

      {/* Buy / Rent / All segmented control */}
      <div className="flex overflow-hidden rounded-full border border-sand-200 bg-white text-xs font-semibold">
        {([undefined, "sale", "rent"] as const).map((lt) => {
          const label = lt === undefined ? t.all : lt === "sale" ? t.buy : t.rent;
          const active = filters.listingType === lt;
          return (
            <button
              key={label}
              onClick={() => set({ listingType: lt })}
              className={`px-3.5 py-2.5 transition-colors ${
                active ? "bg-earth-900 text-white" : "hover:bg-sand-50"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Price */}
      <FilterPopover
        label={priceText}
        active={Boolean(filters.minPrice || filters.maxPrice)}
      >
        {() => (
          <div>
            <div className="flex items-center gap-2">
              <label className="flex-1">
                <span className="mb-1 block text-[11px] font-semibold text-earth-500">
                  {t.min}
                </span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={filters.minPrice ?? ""}
                  onChange={(e) =>
                    set({ minPrice: e.target.value ? Number(e.target.value) : undefined })
                  }
                  className="num w-full rounded-xl border border-sand-200 px-3 py-2 text-sm focus:border-coral-500 focus:outline-none"
                  placeholder="$0"
                />
              </label>
              <label className="flex-1">
                <span className="mb-1 block text-[11px] font-semibold text-earth-500">
                  {t.max}
                </span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={filters.maxPrice ?? ""}
                  onChange={(e) =>
                    set({ maxPrice: e.target.value ? Number(e.target.value) : undefined })
                  }
                  className="num w-full rounded-xl border border-sand-200 px-3 py-2 text-sm focus:border-coral-500 focus:outline-none"
                  placeholder="$2M+"
                />
              </label>
            </div>
          </div>
        )}
      </FilterPopover>

      {/* Beds */}
      <FilterPopover
        label={filters.minBeds ? `${filters.minBeds}+ ${t.beds}` : t.beds}
        active={Boolean(filters.minBeds)}
      >
        {(close) => (
          <div className="flex flex-wrap gap-2">
            <Chip
              label={t.any}
              active={!filters.minBeds}
              onClick={() => {
                set({ minBeds: undefined });
                close();
              }}
            />
            {BED_OPTIONS.map((n) => (
              <Chip
                key={n}
                label={`${n}+`}
                active={filters.minBeds === n}
                onClick={() => {
                  set({ minBeds: n });
                  close();
                }}
              />
            ))}
          </div>
        )}
      </FilterPopover>

      {/* Property type */}
      <FilterPopover
        label={
          filters.propertyType
            ? PROPERTY_TYPE_LABEL[filters.propertyType][lang]
            : t.type
        }
        active={Boolean(filters.propertyType)}
      >
        {(close) => (
          <div className="flex flex-wrap gap-2">
            <Chip
              label={t.any}
              active={!filters.propertyType}
              onClick={() => {
                set({ propertyType: undefined });
                close();
              }}
            />
            {PROPERTY_TYPES.map((pt: PropertyType) => (
              <Chip
                key={pt}
                label={PROPERTY_TYPE_LABEL[pt][lang]}
                active={filters.propertyType === pt}
                onClick={() => {
                  set({ propertyType: pt });
                  close();
                }}
              />
            ))}
          </div>
        )}
      </FilterPopover>

      {/* Amenities */}
      <FilterPopover
        label={
          <span className="flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {t.more}
            {filters.amenities.length > 0 && (
              <span className="num">({filters.amenities.length})</span>
            )}
          </span>
        }
        active={filters.amenities.length > 0}
      >
        {() => (
          <div className="flex flex-wrap gap-2">
            {AMENITIES.map((a) => {
              const on = filters.amenities.includes(a);
              return (
                <Chip
                  key={a}
                  label={AMENITY_LABEL[a][lang]}
                  active={on}
                  onClick={() =>
                    set({
                      amenities: on
                        ? filters.amenities.filter((x) => x !== a)
                        : [...filters.amenities, a],
                    })
                  }
                />
              );
            })}
          </div>
        )}
      </FilterPopover>

      {count > 0 && (
        <button
          onClick={() => onChange({ ...EMPTY_FILTERS, sort: filters.sort })}
          className="flex items-center gap-1 rounded-full px-2 py-2 text-xs font-semibold text-coral-600 transition-colors hover:text-coral-500"
        >
          <X className="h-3.5 w-3.5" />
          {t.clear}
        </button>
      )}
    </div>
  );
}

function Chip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
        active
          ? "border-earth-900 bg-earth-900 text-white"
          : "border-sand-200 bg-white hover:border-earth-400"
      }`}
    >
      {label}
    </button>
  );
}
