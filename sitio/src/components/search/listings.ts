"use client";

import { useEffect, useState } from "react";
import type { Property } from "@/lib/properties";
import type { Locality } from "@/lib/directory-data";
import { fold } from "@/lib/catalog";

/**
 * Publicaciones aprobadas de una provincia. Arranca con las del HTML estático y
 * después consulta /api/properties (incluye lo cargado y aprobado en la demostración).
 */
export function useProvinceListings(province: string, section: "propiedades" | "subastas", initial: Property[]) {
  const [items, setItems] = useState<Property[]>(initial);
  useEffect(() => {
    let alive = true;
    fetch(`/api/properties?provincia=${encodeURIComponent(province)}&seccion=${section}&limit=500`)
      .then((r) => r.json())
      .then((d) => alive && Array.isArray(d.items) && setItems(d.items))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [province, section]);
  return items;
}

/** Coordenadas de una publicación: las marcadas por el anunciante o, si no, las de su localidad. */
export function placeOf(p: { lat: number | null; lng: number | null; locality: string }, localities: Locality[]) {
  if (p.lat != null && p.lng != null) return { lat: Number(p.lat), lng: Number(p.lng) };
  const l = localities.find((x) => fold(x.name) === fold(p.locality));
  return l ? { lat: l.lat, lng: l.lng } : null;
}

/** Localidades para los desplegables: las de la provincia más las que aparecen en las fichas. */
export function localityOptions(localities: Locality[], extra: string[]) {
  const seen = new Map<string, string>();
  for (const name of [...localities.map((l) => l.name), ...extra]) {
    const key = fold(name || "");
    if (key && !seen.has(key)) seen.set(key, name);
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b, "es"));
}
