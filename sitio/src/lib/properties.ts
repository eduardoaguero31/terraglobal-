import seed from "@/data/seed.json";
import { isRuralKind, legacyKinds, propertyTypeGroups } from "@/lib/catalog";

export type PropertyImage = { id: string; url: string };

export type Property = {
  id: string;
  slug: string;
  title: string;
  description: string;
  operation: "venta" | "alquiler" | "subasta" | string;
  kind: "casa" | "departamento" | "terreno" | "campo" | "comercial" | "industria" | string;
  province: string;
  locality: string;
  address: string | null;
  lat: number | null;
  lng: number | null;
  price: number | null;
  currency: "USD" | "ARS" | string;
  priceOnRequest: boolean;
  surfaceTotal: number | null;
  surfaceCovered: number | null;
  rooms: number | null;
  bathrooms: number | null;
  auctionUrl: string | null;
  auctionDate: string | null;
  organizer: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  featured: boolean;
  publishedAt: string | null;
  images: PropertyImage[];
  // Campos que agrega el servidor (o demo-shim.js) en el panel de usuario/admin.
  status?: string;
  ownerId?: string;
  createdAt?: string;
  expiresAt?: string | null;
  rejectReason?: string | null;
  owner?: { email: string; name: string };
  // Datos agregados para los buscadores de provincia (PDF del cliente, 19/12/2026).
  barrio?: string | null;
  conditions?: string[];
  bedrooms?: number | string | null;
  garages?: number | string | null;
  amenities?: string[];
  soil?: string[];
  infrastructure?: string[];
  water?: string[];
  age?: string | null;
  legal?: string | null;
  // Subastas de terceros.
  auctionEnd?: string | null;
  auctionCategory?: string | null;
  executionType?: string | null;
  baseMode?: string | null;
  auctionPlace?: string | null;
  organizerLicense?: string | null;
  organizerCollege?: string | null;
  videoUrl?: string | null;
  documents?: { id: string; name: string; url: string; kind?: string }[];
};

export const operations = ["venta", "alquiler", "alquiler-temporal", "subasta"] as const;
/** Todos los tipos de propiedad, en el orden de las categorías del buscador. */
export const kinds = propertyTypeGroups.flatMap((g) => g.options.map((t) => t.id));
export const statuses = ["borrador", "pendiente", "publicada", "rechazada", "pausada", "vencida"] as const;

export const kindLabels: Record<string, string> = {
  ...Object.fromEntries(propertyTypeGroups.flatMap((g) => g.options.map((t) => [t.id, t.label]))),
  ...Object.fromEntries(Object.entries(legacyKinds).map(([id, k]) => [id, k.label])),
  // Bienes que solo se publican como subasta.
  inmueble: "Inmueble urbano",
  maquinaria: "Maquinaria / Flota",
};
export const operationLabels: Record<string, string> = {
  venta: "Venta",
  alquiler: "Alquiler",
  "alquiler-temporal": "Alquiler temporal",
  subasta: "Subasta",
};

/** Superficie con la unidad que corresponde: hectáreas para campos, m² para el resto. */
export function surfaceText(kind: string, m2: number | string | null | undefined) {
  const value = Number(m2);
  if (!value) return "";
  if (isRuralKind(kind)) return (value / 10000).toLocaleString("es-AR", { maximumFractionDigits: 2 }) + " ha";
  return value.toLocaleString("es-AR") + " m²";
}
export const statusLabels: Record<string, string> = {
  borrador: "Borrador",
  pendiente: "En revisión",
  publicada: "Publicada",
  rechazada: "Rechazada",
  pausada: "Pausada",
  vencida: "Vencida",
};

/** Publicaciones de ejemplo incluidas en el sitio estático. */
export const seedProperties = seed.properties as Property[];

/** Publicaciones iniciales de cada listado (las que se renderizan en el HTML). */
export function propertiesOfSection(section: "propiedades" | "subastas" | "industrias") {
  if (section === "subastas") return seedProperties.filter((p) => p.operation === "subasta");
  if (section === "industrias") return seedProperties.filter((p) => p.kind === "industria");
  return seedProperties.filter((p) => p.operation !== "subasta");
}

/** Publicaciones iniciales de una provincia (las que se renderizan en el HTML). */
export function propertiesOfProvince(slug: string) {
  return seedProperties.filter((p) => p.province === slug);
}
