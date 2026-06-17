"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { useLang } from "@/components/providers/language-provider";
import { compactPrice } from "@/lib/listing-format";
import type { PropertyDTO } from "@/lib/types";

export interface MapBounds {
  swLng: number;
  swLat: number;
  neLng: number;
  neLat: number;
}

interface PropertyMapProps {
  properties: PropertyDTO[];
  hoveredId: string | null;
  activeId?: string | null;
  onHoverProperty: (id: string | null) => void;
  onSelectProperty?: (id: string) => void;
  onBoundsChange?: (bounds: MapBounds) => void;
  className?: string;
}

// Asheville, NC default view
const DEFAULT_CENTER: [number, number] = [35.5951, -82.5515];
const DEFAULT_ZOOM = 12;

function pinIcon(label: string, active: boolean): L.DivIcon {
  return L.divIcon({
    className: "nh-pin",
    html: `<div class="nh-pin-wrap"><span class="nh-pin-pill${active ? " nh-pin-pill--active" : ""}">${label}</span></div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

function BoundsWatcher({
  onBoundsChange,
}: {
  onBoundsChange?: (b: MapBounds) => void;
}) {
  const map = useMapEvents({
    moveend: () => report(),
    zoomend: () => report(),
  });

  function report() {
    if (!onBoundsChange) return;
    // A hidden/zero-size map yields a degenerate box — don't drive search with it.
    const size = map.getSize();
    if (size.x === 0 || size.y === 0) return;
    const b = map.getBounds();
    onBoundsChange({
      swLng: b.getWest(),
      swLat: b.getSouth(),
      neLng: b.getEast(),
      neLat: b.getNorth(),
    });
  }

  // Report the initial viewport once mounted so the parent's bbox matches.
  useEffect(() => {
    report();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}

/** Keeps Leaflet sized correctly when its container first appears (e.g. after
 * toggling map view on mobile). */
function InvalidateOnMount() {
  const map = useMap();
  useEffect(() => {
    const id = setTimeout(() => map.invalidateSize(), 0);
    return () => clearTimeout(id);
  }, [map]);
  return null;
}

export default function PropertyMap({
  properties,
  hoveredId,
  activeId,
  onHoverProperty,
  onSelectProperty,
  onBoundsChange,
  className = "",
}: PropertyMapProps) {
  const { lang } = useLang();

  const markers = useMemo(
    () =>
      properties.map((p) => ({
        p,
        label: compactPrice(p.price, p.listingType, lang),
        lat: p.location.coordinates[1],
        lng: p.location.coordinates[0],
      })),
    [properties, lang],
  );

  return (
    <MapContainer
      center={DEFAULT_CENTER}
      zoom={DEFAULT_ZOOM}
      scrollWheelZoom
      className={`h-full w-full ${className}`}
      style={{ background: "#F6F1EA" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
      />
      <InvalidateOnMount />
      <BoundsWatcher onBoundsChange={onBoundsChange} />
      {markers.map(({ p, label, lat, lng }) => {
        const active = p.id === hoveredId || p.id === activeId;
        return (
          <Marker
            key={`${p.id}-${active ? "a" : "n"}`}
            position={[lat, lng]}
            icon={pinIcon(label, active)}
            zIndexOffset={active ? 1000 : 0}
            eventHandlers={{
              mouseover: () => onHoverProperty(p.id),
              mouseout: () => onHoverProperty(null),
              click: () => onSelectProperty?.(p.id),
            }}
          />
        );
      })}
    </MapContainer>
  );
}
