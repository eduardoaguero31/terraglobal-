"use client";

import { useEffect, useRef, useState } from "react";
import type { Circle, LayerGroup, Map as LeafletMap } from "leaflet";
import { useT } from "@/lib/site";

type Leaflet = typeof import("leaflet");
export type MapPoint = { lat: number; lng: number; label: string };

const tiles = "https://wms.ign.gob.ar/geoserver/gwc/service/tms/1.0.0/capabaseargenmap@EPSG%3A3857@png/{z}/{x}/{-y}.png";
const attribution = '<a href="https://www.ign.gob.ar/" target="_blank" rel="noopener noreferrer">Instituto Geográfico Nacional</a>';

/** Distancia en km entre dos puntos. */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/**
 * Mapa de la provincia. Con onCenter, un clic fija el centro de búsqueda y se dibuja el radio;
 * sin onCenter, solo muestra los puntos (por ejemplo, la ubicación de una ficha).
 */
export default function RadiusMap({
  province,
  center,
  km = 0,
  onCenter,
  points = [],
  zoom,
  className = "tg-map",
}: {
  province?: string;
  center?: { lat: number; lng: number } | null;
  km?: number;
  onCenter?: (lat: number, lng: number) => void;
  points?: MapPoint[];
  zoom?: number;
  className?: string;
}) {
  const { L } = useT();
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const lib = useRef<Leaflet | null>(null);
  const circle = useRef<Circle | null>(null);
  const layer = useRef<LayerGroup | null>(null);
  const [ready, setReady] = useState(false);
  const pick = useRef(onCenter);
  pick.current = onCenter;

  useEffect(() => {
    if (!box.current || map.current) return;
    let cancelled = false;
    (async () => {
      const leaflet = (await import("leaflet")).default;
      if (cancelled || !box.current) return;
      lib.current = leaflet;
      const m = leaflet.map(box.current, { scrollWheelZoom: false }).setView([-34.6, -64], 4);
      leaflet.tileLayer(tiles, { maxZoom: 18, attribution }).addTo(m);
      m.on("click", (e) => pick.current?.(+e.latlng.lat.toFixed(5), +e.latlng.lng.toFixed(5)));
      layer.current = leaflet.layerGroup().addTo(m);
      map.current = m;
      setReady(true);
    })();
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Encuadre inicial: el punto indicado o la provincia completa.
  useEffect(() => {
    if (!ready) return;
    if (zoom && points[0]) {
      map.current?.setView([points[0].lat, points[0].lng], zoom);
      return;
    }
    if (!province) return;
    fetch(`/geo/provincias/${province}.json`)
      .then((r) => r.json())
      .then((geo) => {
        const [w, s, e, n] = geo.features[0].properties.bbox;
        map.current?.fitBounds([
          [s, w],
          [n, e],
        ]);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, province]);

  useEffect(() => {
    const leaflet = lib.current;
    if (!ready || !leaflet || !layer.current) return;
    layer.current.clearLayers();
    for (const p of points) {
      leaflet
        .circleMarker([p.lat, p.lng], { radius: 7, color: "#fff", weight: 2, fillColor: "#183e35", fillOpacity: 1 })
        .bindTooltip(p.label)
        .addTo(layer.current);
    }
  }, [ready, points]);

  useEffect(() => {
    const leaflet = lib.current;
    const m = map.current;
    if (!ready || !leaflet || !m) return;
    circle.current?.remove();
    circle.current = null;
    if (center && km > 0) {
      circle.current = leaflet
        .circle([center.lat, center.lng], { radius: km * 1000, color: "#c29b57", weight: 2, fillColor: "#c29b57", fillOpacity: 0.12 })
        .addTo(m);
      m.fitBounds(circle.current.getBounds(), { padding: [20, 20] });
    }
  }, [ready, center, km]);

  return L(<div ref={box} className={className} role="application" aria-label="Mapa" />);
}
