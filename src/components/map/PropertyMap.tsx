"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import Link from "next/link";
import { formatINR, type PropertyListing } from "@/lib/format";

const goldIcon = L.divIcon({
  className: "custom-gold-pin",
  html: `<div style="width:18px;height:18px;border-radius:9999px;background:#C6A15B;border:3px solid #211711;box-shadow:0 0 12px rgba(198,161,91,0.75);"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

interface PropertyMapProps {
  properties: PropertyListing[];
  center?: [number, number];
  zoom?: number;
  heightClass?: string;
}

export function PropertyMap({
  properties,
  center = [19.076, 72.8777],
  zoom = 11,
  heightClass = "h-[420px]",
}: PropertyMapProps) {
  const mappable = properties.filter((p) => {
    const lat = p.latitude ?? p.location?.latitude;
    const lng = p.longitude ?? p.location?.longitude;
    return typeof lat === "number" && typeof lng === "number";
  });

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-gold/25 ${heightClass}`}
    >
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={false}
        className="h-full w-full z-10"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {mappable.map((prop) => {
          const lat = (prop.latitude ?? prop.location?.latitude) as number;
          const lng = (prop.longitude ?? prop.location?.longitude) as number;
          const priceLabel =
            prop.intent === "rent" || prop.intent === "lease"
              ? `${formatINR(prop.rent_inr)}/mo`
              : formatINR(prop.price_inr);

          return (
            <Marker key={prop.id} position={[lat, lng]} icon={goldIcon}>
              <Popup>
                <div className="min-w-[180px] text-xs text-espresso">
                  <p className="font-semibold">{prop.title}</p>
                  <p className="mt-0.5 text-neutral-600">
                    {prop.location?.name ?? "Mumbai & MMR"}
                  </p>
                  <p className="mt-1 font-bold">{priceLabel}</p>
                  <Link
                    href={`/properties/${prop.slug}`}
                    className="mt-1.5 inline-block font-semibold text-amber-800 underline"
                  >
                    View Property →
                  </Link>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
