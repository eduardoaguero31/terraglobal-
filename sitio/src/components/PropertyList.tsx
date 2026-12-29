"use client";

import { useEffect, useState } from "react";
import { Building2, Search } from "lucide-react";
import { useT } from "@/lib/site";
import { provinces } from "@/lib/provinces";
import { kindLabels, kinds, operationLabels, operations, type Property } from "@/lib/properties";
import PropertyCard from "@/components/PropertyCard";

type Filters = { provincia: string; operacion: string; tipo: string; moneda: string; max: string; q: string };

/** Listado de publicaciones con filtros; consulta /api/properties. */
export default function PropertyList({
  section,
  province,
  initial,
  showFilters = true,
  limit = 24,
  emptyText,
}: {
  section?: "propiedades" | "subastas" | "industrias" | "oportunidades";
  province?: string;
  initial?: Property[];
  showFilters?: boolean;
  limit?: number;
  emptyText?: string;
}) {
  const { L } = useT();
  const [items, setItems] = useState<Property[] | null>(initial ?? null);
  const [filters, setFilters] = useState<Filters>({
    provincia: province || "",
    operacion: "",
    tipo: "",
    moneda: "",
    max: "",
    q: "",
  });
  const [loading, setLoading] = useState(!initial);

  async function load(f: Filters = filters) {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: String(limit) });
      if (section) params.set("seccion", section);
      for (const [k, v] of Object.entries(f)) if (v) params.set(k, v);
      const res = await fetch("/api/properties?" + params);
      const data = await res.json();
      setItems(data.items || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!initial) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const change = (key: keyof Filters, value: string) => {
    const next = { ...filters, [key]: value };
    setFilters(next);
    if (key !== "q" && key !== "max") load(next);
  };

  return L(
    <div className="property-list">
      {showFilters && (
        <form
          className="property-filters"
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
        >
          <label className="pf-search">
            <Search size={16} />
            <input
              value={filters.q}
              onChange={(e) => change("q", e.target.value)}
              placeholder="Buscar por localidad o palabra clave"
              maxLength={80}
            />
          </label>
          {!province && (
            <select aria-label="Provincia" value={filters.provincia} onChange={(e) => change("provincia", e.target.value)}>
              <option value="">Todas las provincias</option>
              {provinces.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          )}
          {section !== "subastas" && (
            <select aria-label="Operación" value={filters.operacion} onChange={(e) => change("operacion", e.target.value)}>
              <option value="">Todas las operaciones</option>
              {operations
                .filter((o) => section !== "propiedades" || o !== "subasta")
                .map((o) => (
                  <option key={o} value={o}>
                    {operationLabels[o]}
                  </option>
                ))}
            </select>
          )}
          {section !== "industrias" && (
            <select aria-label="Tipo de propiedad" value={filters.tipo} onChange={(e) => change("tipo", e.target.value)}>
              <option value="">Todos los tipos</option>
              {kinds.map((k) => (
                <option key={k} value={k}>
                  {kindLabels[k]}
                </option>
              ))}
            </select>
          )}
          <select aria-label="Moneda" value={filters.moneda} onChange={(e) => change("moneda", e.target.value)}>
            <option value="">USD y ARS</option>
            <option value="USD">USD</option>
            <option value="ARS">ARS</option>
          </select>
          <input
            aria-label="Precio máximo"
            type="number"
            min="0"
            value={filters.max}
            onChange={(e) => change("max", e.target.value)}
            placeholder="Precio máximo"
          />
          <button className="primary">Buscar</button>
        </form>
      )}
      {loading && !items ? (
        <p className="fine-print">Cargando publicaciones…</p>
      ) : items && items.length ? (
        <div className="property-grid">
          {items.map((p) => (
            <PropertyCard key={p.id} p={p} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <Building2 size={28} />
          <p>{emptyText || "Todavía no hay publicaciones para estos filtros."}</p>
          <a className="button-link" href="/mi-cuenta?nueva=1">
            Publicar una propiedad
          </a>
        </div>
      )}
    </div>,
  );
}
