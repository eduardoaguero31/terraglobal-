"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Map as MapIcon } from "lucide-react";
import type * as Leaflet from "leaflet";
import { useT } from "@/lib/site";
import type { Locality } from "@/lib/province-data";
import type { Property } from "@/lib/properties";

const layers = [
  { id: "venta", label: "Venta", color: "#183e35" },
  { id: "alquiler", label: "Alquiler", color: "#839d96" },
  { id: "industria", label: "Industrias", color: "#c29b57" },
  { id: "subasta", label: "Subastas", color: "#b88038" },
] as const;

type LayerId = (typeof layers)[number]["id"];

const layerOf = (p: Property): LayerId =>
  p.operation === "subasta" ? "subasta" : p.kind === "industria" ? "industria" : p.operation === "alquiler" ? "alquiler" : "venta";

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Mapa de la provincia (IGN Argenmap + Leaflet). Se carga recién cuando se acerca a la pantalla. */
export default function ProvinceMap({
  slug,
  name,
  localities,
  properties,
}: {
  slug: string;
  name: string;
  localities: Locality[];
  properties: Property[];
}) {
  const { L } = useT();
  const container = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [shown, setShown] = useState<Record<LayerId, boolean>>({
    venta: true,
    alquiler: true,
    industria: true,
    subasta: true,
  });
  const groups = useRef<Partial<Record<LayerId, Leaflet.LayerGroup>>>({});
  const map = useRef<Leaflet.Map | null>(null);
  const located = useMemo(
    () => properties.filter((p) => typeof p.lat === "number" && typeof p.lng === "number"),
    [properties],
  );

  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || !container.current || map.current) return;
    let cancelled = false;
    setStatus("loading");
    (async () => {
      try {
        const leaflet = (await import("leaflet")).default;
        const geo = await (await fetch(`/geo/provincias/${slug}.json`)).json();
        if (cancelled || !container.current) return;
        const m = leaflet.map(container.current, { scrollWheelZoom: false, zoomSnap: 0.25 });
        map.current = m;
        leaflet
          .tileLayer(
            "https://wms.ign.gob.ar/geoserver/gwc/service/tms/1.0.0/capabaseargenmap@EPSG%3A3857@png/{z}/{x}/{-y}.png",
            {
              minZoom: 3,
              maxZoom: 18,
              attribution:
                '<a href="https://www.ign.gob.ar/" target="_blank" rel="noopener noreferrer">Instituto Geográfico Nacional</a>',
            },
          )
          .addTo(m);
        leaflet
          .geoJSON(geo, {
            style: { color: "#183e35", weight: 2, fillColor: "#183e35", fillOpacity: 0.06 },
            interactive: false,
          })
          .addTo(m);
        const [west, south, east, north] = geo.features[0].properties.bbox;
        m.fitBounds(
          [
            [south, west],
            [north, east],
          ],
          { padding: [16, 16] },
        );
        for (const l of localities) {
          leaflet
            .circleMarker([l.lat, l.lng], { radius: 4, color: "#183e35", weight: 1.5, fillColor: "#f7f3eb", fillOpacity: 1 })
            .bindTooltip(escapeHtml(l.name), { direction: "top" })
            .addTo(m);
        }
        for (const layer of layers) groups.current[layer.id] = leaflet.layerGroup().addTo(m);
        for (const p of located) {
          const layer = layers.find((l) => l.id === layerOf(p))!;
          leaflet
            .circleMarker([p.lat!, p.lng!], { radius: 8, color: "#fff", weight: 2, fillColor: layer.color, fillOpacity: 1 })
            .bindPopup(
              `<strong>${escapeHtml(p.title)}</strong><br>${escapeHtml(p.locality)}<br><a href="/propiedades/${encodeURIComponent(p.slug)}">Ver publicación</a>`,
            )
            .addTo(groups.current[layer.id]!);
        }
        setStatus("ready");
      } catch (e) {
        console.error("[mapa]", e);
        if (!cancelled) setStatus("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [visible, slug, localities, located]);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    for (const layer of layers) {
      const g = groups.current[layer.id];
      if (!g) continue;
      if (shown[layer.id] && !m.hasLayer(g)) g.addTo(m);
      if (!shown[layer.id] && m.hasLayer(g)) m.removeLayer(g);
    }
  }, [shown, status]);

  useEffect(() => () => void map.current?.remove(), []);

  const counts = Object.fromEntries(layers.map((l) => [l.id, located.filter((p) => layerOf(p) === l.id).length]));

  return L(
    <section id="mapa" className="province-opportunities">
      <div className="province-block-head">
        <MapIcon />
        <div>
          <h2>Mapa de {name}</h2>
          <p>Límites oficiales, principales localidades y publicaciones con ubicación confirmada.</p>
        </div>
      </div>
      <div className="map-filters" role="group" aria-label="Filtrar publicaciones en el mapa">
        {layers.map((l) => (
          <button
            key={l.id}
            aria-pressed={shown[l.id]}
            className={shown[l.id] ? "active" : ""}
            onClick={() => setShown((s) => ({ ...s, [l.id]: !s[l.id] }))}
          >
            <i style={{ background: l.color }} aria-hidden="true" />
            {l.label} ({counts[l.id]})
          </button>
        ))}
      </div>
      <div className="province-map" ref={container} role="region" aria-label={"Mapa de " + name}>
        {status !== "ready" && (
          <p className="province-map-status">{status === "error" ? "No se pudo cargar el mapa." : "Cargando mapa…"}</p>
        )}
      </div>
      {located.length === 0 ? (
        <p className="fine-print">Todavía no hay publicaciones con ubicación confirmada en {name}.</p>
      ) : (
        <ul className="map-list">
          {located.map((p) => (
            <li key={p.id}>
              <a href={"/propiedades/" + p.slug} data-no-translate="true">
                {p.title}
              </a>{" "}
              <small data-no-translate="true">· {p.locality}</small>
            </li>
          ))}
        </ul>
      )}
      <p className="fine-print">
        Cartografía: Instituto Geográfico Nacional (Argenmap). Límites: IGN. Localidades: Georef. Solo se muestran
        publicaciones con coordenadas cargadas por su anunciante.
      </p>
    </section>,
  );
}
