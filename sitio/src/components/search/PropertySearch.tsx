"use client";

import { useMemo, useRef, useState } from "react";
import { Building2, MapPinned, X } from "lucide-react";
import { useT } from "@/lib/site";
import {
  bathSteps,
  bedroomSteps,
  commercialConditions,
  fold,
  garageSteps,
  kindGroup,
  legalStatuses,
  propertyAges,
  propertyOperations,
  propertySorts,
  propertyTypeGroups,
  roomSteps,
  ruralInfrastructure,
  ruralWater,
  soilAptitudes,
  urbanAmenities,
} from "@/lib/catalog";
import type { Property } from "@/lib/properties";
import type { Locality } from "@/lib/directory-data";
import PropertyCard from "@/components/PropertyCard";
import RadiusMap, { distanceKm } from "@/components/search/RadiusMap";
import { CheckList, Chips, MultiSelect, Range, Results, SearchForm, matchStep } from "@/components/search/SearchKit";
import { localityOptions, placeOf, useProvinceListings } from "@/components/search/listings";

type Filters = {
  op: string;
  types: string[];
  locality: string;
  zone: string;
  center: { lat: number; lng: number } | null;
  km: number;
  currency: string;
  min: string;
  max: string;
  conditions: string[];
  sMin: string;
  sMax: string;
  cMin: string;
  cMax: string;
  rooms: string;
  bedrooms: string;
  baths: string;
  garages: string;
  amenities: string[];
  soil: string[];
  infrastructure: string[];
  water: string[];
  age: string[];
  legal: string[];
};

const empty: Filters = {
  op: "",
  types: [],
  locality: "",
  zone: "",
  center: null,
  km: 0,
  currency: "USD",
  min: "",
  max: "",
  conditions: [],
  sMin: "",
  sMax: "",
  cMin: "",
  cMax: "",
  rooms: "",
  bedrooms: "",
  baths: "",
  garages: "",
  amenities: [],
  soil: [],
  infrastructure: [],
  water: [],
  age: [],
  legal: [],
};

const scopesOf = (types: string[]) => new Set(types.map((t) => kindGroup(t)?.scope));
const hasAll = (list: string[] | undefined, wanted: string[]) => wanted.every((w) => (list || []).includes(w));

/** Buscador de propiedades (inmuebles y campos) de una provincia. */
export default function PropertySearch({
  province,
  name,
  localities,
  initial,
}: {
  province: string;
  name: string;
  localities: Locality[];
  initial: Property[];
}) {
  const { L } = useT();
  const listings = useProvinceListings(province, "propiedades", initial);
  const [draft, setDraft] = useState<Filters>(empty);
  const [applied, setApplied] = useState<Filters>(empty);
  const [sort, setSort] = useState("recientes");
  const [showMap, setShowMap] = useState(false);
  const results = useRef<HTMLDivElement>(null);
  const set = <K extends keyof Filters>(key: K, value: Filters[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const scopes = scopesOf(draft.types);
  const urban = scopes.has("urbano");
  const rural = scopes.has("rural");
  const hectares = (f: Filters) => {
    const s = scopesOf(f.types);
    return s.size > 0 && [...s].every((x) => x === "rural");
  };
  const departmentOf = (locality: string) => localities.find((l) => fold(l.name) === fold(locality))?.department ?? "";

  const localityList = localityOptions(
    localities,
    listings.map((p) => p.locality),
  );
  // Barrio / zona / departamento: depende de la localidad elegida.
  const zoneOptions = useMemo(() => {
    const inLocality = listings.filter((p) => !draft.locality || fold(p.locality) === fold(draft.locality));
    const barrios = [...new Set(inLocality.map((p) => p.barrio).filter(Boolean) as string[])].sort();
    const departments = [
      ...new Set(
        (draft.locality ? localities.filter((l) => fold(l.name) === fold(draft.locality)) : localities)
          .map((l) => l.department)
          .filter(Boolean) as string[],
      ),
    ].sort();
    return { barrios, departments };
  }, [listings, localities, draft.locality]);

  function matches(p: Property, f: Filters) {
    if (f.op && p.operation !== f.op) return false;
    if (f.types.length && !f.types.includes(p.kind) && !(p.kind === "campo" && f.types.some((t) => kindGroup(t)?.id === "rural")))
      return false;
    if (f.locality && !fold(p.locality).includes(fold(f.locality))) return false;
    if (f.zone.startsWith("b:") && fold(p.barrio || "") !== fold(f.zone.slice(2))) return false;
    if (f.zone.startsWith("d:") && departmentOf(p.locality) !== f.zone.slice(2)) return false;
    if (f.center && f.km > 0) {
      const at = placeOf(p, localities);
      if (!at || distanceKm(at, f.center) > f.km) return false;
    }
    if (f.min || f.max) {
      if (!p.price || p.currency !== f.currency) return false;
      if (f.min && p.price < Number(f.min)) return false;
      if (f.max && p.price > Number(f.max)) return false;
    }
    if (!hasAll(p.conditions, f.conditions)) return false;
    const factor = hectares(f) ? 10000 : 1;
    const total = Number(p.surfaceTotal) || 0;
    if (f.sMin && total < Number(f.sMin) * factor) return false;
    if (f.sMax && (!total || total > Number(f.sMax) * factor)) return false;
    const covered = Number(p.surfaceCovered) || 0;
    if (f.cMin && covered < Number(f.cMin)) return false;
    if (f.cMax && (!covered || covered > Number(f.cMax))) return false;
    const s = scopesOf(f.types);
    if (s.has("urbano")) {
      if (!matchStep(f.rooms, p.rooms) || !matchStep(f.bedrooms, p.bedrooms) || !matchStep(f.baths, p.bathrooms) || !matchStep(f.garages, p.garages))
        return false;
      if (!hasAll(p.amenities, f.amenities)) return false;
    }
    if (s.has("rural")) {
      if (!hasAll(p.soil, f.soil) || !hasAll(p.infrastructure, f.infrastructure) || !hasAll(p.water, f.water)) return false;
    }
    if (f.age.length && !f.age.includes(p.age || "")) return false;
    if (f.legal.length && !f.legal.includes(p.legal || "")) return false;
    return true;
  }

  const count = listings.filter((p) => matches(p, draft)).length;
  const found = useMemo(() => {
    const list = listings.filter((p) => matches(p, applied));
    const price = (p: Property) => (p.priceOnRequest || !p.price ? null : p.price);
    const time = (p: Property) => new Date(p.publishedAt || p.createdAt || 0).getTime();
    return list.sort((a, b) => {
      if (sort === "precio-asc" || sort === "precio-desc") {
        const pa = price(a);
        const pb = price(b);
        if (pa == null) return pb == null ? 0 : 1;
        if (pb == null) return -1;
        return sort === "precio-asc" ? pa - pb : pb - pa;
      }
      if (sort === "superficie") return (Number(b.surfaceTotal) || 0) - (Number(a.surfaceTotal) || 0);
      return Number(b.featured) - Number(a.featured) || time(b) - time(a);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listings, applied, sort]);

  const unit = hectares(draft) ? "ha" : "m²";

  return L(
    <div className="tg-module">
      <SearchForm
        title="Buscar propiedades en la provincia"
        buttonText="Buscar propiedades"
        countText={"Ver " + (count === 1 ? "1 propiedad" : count + " propiedades") + " en " + name}
        onSearch={() => {
          setApplied(draft);
          results.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
        onClear={() => {
          setDraft(empty);
          setApplied(empty);
          setShowMap(false);
        }}
      >
        <div className="tg-grid">
          <fieldset className="tg-group">
            <legend>1. Tipo de operación</legend>
            <Chips label="Operación" options={propertyOperations} value={draft.op} onChange={(v: string) => set("op", v)} />
          </fieldset>
          <fieldset className="tg-group">
            <legend>2. Categoría y tipo de propiedad</legend>
            <MultiSelect
              label="Categoría principal"
              groups={propertyTypeGroups}
              value={draft.types}
              onChange={(v) => set("types", v)}
              placeholder="Todas las categorías"
            />
          </fieldset>
          <fieldset className="tg-group tg-wide">
            <legend>3. Ubicación local (dentro de {name})</legend>
            <div className="tg-row">
              <label className="tg-field">
                <span className="tg-label">Localidad / ciudad</span>
                <input
                  list={"localidades-" + province}
                  value={draft.locality}
                  onChange={(e) => setDraft((d) => ({ ...d, locality: e.target.value, zone: "" }))}
                  placeholder="Escribí o elegí una localidad"
                  maxLength={100}
                />
                <datalist id={"localidades-" + province}>
                  {localityList.map((l) => (
                    <option key={l} value={l} />
                  ))}
                </datalist>
              </label>
              <label className="tg-field">
                <span className="tg-label">Barrio / zona / departamento</span>
                <select value={draft.zone} onChange={(e) => set("zone", e.target.value)}>
                  <option value="">Todos</option>
                  {zoneOptions.barrios.length > 0 && (
                    <optgroup label="Barrios y zonas">
                      {zoneOptions.barrios.map((b) => (
                        <option key={b} value={"b:" + b}>
                          {b}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {zoneOptions.departments.length > 0 && (
                    <optgroup label="Departamentos">
                      {zoneOptions.departments.map((d) => (
                        <option key={d} value={"d:" + d}>
                          {d}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </label>
              <div className="tg-field">
                <span className="tg-label">Búsqueda por mapa / radio</span>
                <button type="button" className="button-link" aria-expanded={showMap} onClick={() => setShowMap(!showMap)}>
                  <MapPinned size={16} /> {draft.center && draft.km ? "Radio de " + draft.km + " km" : showMap ? "Ocultar mapa" : "Marcar en el mapa"}
                </button>
              </div>
            </div>
            {showMap && (
              <div className="tg-map-box">
                <p className="fine-print">Tocá el mapa para fijar el centro de la búsqueda y elegí el radio en km.</p>
                <RadiusMap
                  province={province}
                  center={draft.center}
                  km={draft.km}
                  onCenter={(lat, lng) => setDraft((d) => ({ ...d, center: { lat, lng }, km: d.km || 20 }))}
                  points={listings.flatMap((p) => {
                    const at = placeOf(p, localities);
                    return at ? [{ ...at, label: p.title }] : [];
                  })}
                />
                <div className="tg-radius">
                  <label>
                    Radio: <strong>{draft.km || 20} km</strong>
                    <input
                      type="range"
                      min="5"
                      max="300"
                      step="5"
                      value={draft.km || 20}
                      disabled={!draft.center}
                      onChange={(e) => set("km", Number(e.target.value))}
                    />
                  </label>
                  {draft.center && (
                    <button type="button" className="tg-link" onClick={() => setDraft((d) => ({ ...d, center: null, km: 0 }))}>
                      <X size={14} /> Quitar radio
                    </button>
                  )}
                </div>
              </div>
            )}
          </fieldset>
          <fieldset className="tg-group">
            <legend>4. Parámetros económicos</legend>
            <Chips label="Moneda" options={["USD", "ARS"]} value={draft.currency} onChange={(v: string) => set("currency", v || "USD")} />
            <Range label={"Precio (" + draft.currency + ")"} min={draft.min} max={draft.max} onMin={(v) => set("min", v)} onMax={(v) => set("max", v)} />
            <CheckList label="Condiciones comerciales" options={commercialConditions} value={draft.conditions} onChange={(v) => set("conditions", v)} />
          </fieldset>
          <fieldset className="tg-group">
            <legend>5. Superficie y dimensiones</legend>
            <p className="tg-unit">
              Unidad de medida: <strong>{unit === "ha" ? "hectáreas (ha)" : "m²"}</strong>
              <small> · se ajusta sola: ha para campos, m² para el resto</small>
            </p>
            <Range label={"Superficie total (" + unit + ")"} min={draft.sMin} max={draft.sMax} onMin={(v) => set("sMin", v)} onMax={(v) => set("sMax", v)} />
            <Range label="Superficie cubierta (m²)" min={draft.cMin} max={draft.cMax} onMin={(v) => set("cMin", v)} onMax={(v) => set("cMax", v)} />
          </fieldset>
          <fieldset className="tg-group tg-wide">
            <legend>6. Filtros específicos por tipo de inmueble</legend>
            {!urban && !rural && <p className="fine-print">Elegí una categoría (residencial, comercial o rural) para ver sus filtros.</p>}
            {urban && (
              <div className="tg-subgroup">
                <h4>Residencial / comercial (urbano)</h4>
                <div className="tg-row">
                  <Chips label="Ambientes" options={roomSteps} value={draft.rooms} onChange={(v: string) => set("rooms", v)} />
                  <Chips label="Dormitorios" options={bedroomSteps} value={draft.bedrooms} onChange={(v: string) => set("bedrooms", v)} />
                  <Chips label="Baños" options={bathSteps} value={draft.baths} onChange={(v: string) => set("baths", v)} />
                  <Chips label="Cocheras" options={garageSteps} value={draft.garages} onChange={(v: string) => set("garages", v)} />
                </div>
                <CheckList label="Comodidades" options={urbanAmenities} value={draft.amenities} onChange={(v) => set("amenities", v)} />
              </div>
            )}
            {rural && (
              <div className="tg-subgroup">
                <h4>Campos / terrenos rurales</h4>
                <CheckList label="Aptitud del suelo" options={soilAptitudes} value={draft.soil} onChange={(v) => set("soil", v)} />
                <CheckList label="Infraestructura" options={ruralInfrastructure} value={draft.infrastructure} onChange={(v) => set("infrastructure", v)} />
                <CheckList label="Recursos hídricos y acceso" options={ruralWater} value={draft.water} onChange={(v) => set("water", v)} />
              </div>
            )}
          </fieldset>
          <fieldset className="tg-group tg-wide">
            <legend>7. Estado y documentación</legend>
            <div className="tg-row">
              <CheckList label="Antigüedad" options={propertyAges} value={draft.age} onChange={(v) => set("age", v)} />
              <CheckList label="Situación jurídica" options={legalStatuses} value={draft.legal} onChange={(v) => set("legal", v)} />
            </div>
          </fieldset>
        </div>
      </SearchForm>
      <div className="tg-results-head" ref={results}>
        <h3>
          <Building2 size={20} /> {found.length === 1 ? "1 propiedad" : found.length + " propiedades"} en {name}
        </h3>
        <label>
          Ordenar por
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            {propertySorts.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Results
        items={found}
        className="property-grid"
        render={(p) => <PropertyCard key={p.id} p={p} />}
        empty={
          <>
            <Building2 size={28} />
            <p>{listings.length ? "No hay propiedades para estos filtros. Probá con menos filtros." : "Todavía no hay publicaciones en " + name + "."}</p>
            <a className="button-link" href="/mi-cuenta?nueva=1">
              Publicar una propiedad
            </a>
          </>
        }
      />
    </div>,
  );
}
