"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";

function pinIcon(): L.DivIcon {
  return L.divIcon({
    className: "nh-loc",
    html: `<span class="nh-loc-dot"></span>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}

function Resizer() {
  const map = useMap();
  useEffect(() => {
    const id = setTimeout(() => map.invalidateSize(), 0);
    return () => clearTimeout(id);
  }, [map]);
  return null;
}

function ClickToPlace({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click: (e) => onPick(e.latlng.lat, e.latlng.lng),
  });
  return null;
}

export default function LocationPicker({
  lat,
  lng,
  onPick,
}: {
  lat: number;
  lng: number;
  onPick: (lat: number, lng: number) => void;
}) {
  return (
    <MapContainer
      center={[lat, lng]}
      zoom={12}
      scrollWheelZoom
      className="h-full w-full"
      style={{ background: "#F6F1EA" }}
    >
      <TileLayer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />
      <Resizer />
      <ClickToPlace onPick={onPick} />
      <Marker
        position={[lat, lng]}
        icon={pinIcon()}
        draggable
        eventHandlers={{
          dragend: (e) => {
            const m = e.target as L.Marker;
            const p = m.getLatLng();
            onPick(p.lat, p.lng);
          },
        }}
      />
    </MapContainer>
  );
}
