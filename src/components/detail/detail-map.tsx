"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";

function locationIcon(): L.DivIcon {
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

export default function DetailMap({
  lat,
  lng,
  className = "",
}: {
  lat: number;
  lng: number;
  className?: string;
}) {
  return (
    <MapContainer
      center={[lat, lng]}
      zoom={14}
      scrollWheelZoom={false}
      dragging={false}
      doubleClickZoom={false}
      zoomControl={false}
      attributionControl={false}
      className={`h-full w-full ${className}`}
      style={{ background: "#F6F1EA" }}
    >
      <TileLayer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />
      <Resizer />
      <Marker position={[lat, lng]} icon={locationIcon()} />
    </MapContainer>
  );
}
