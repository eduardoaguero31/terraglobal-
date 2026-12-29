"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Map as LeafletMap, CircleMarker } from "leaflet";
import { ArrowLeft, ArrowRight, Eye, Save, Send, Trash2, Upload } from "lucide-react";
import { useT } from "@/lib/site";
import { provinces } from "@/lib/provinces";
import { kindLabels, operationLabels, operations, statusLabels, type Property } from "@/lib/properties";
import { argInputToIso, isoToArgInput } from "@/lib/dates";
import {
  auctionCategories,
  baseModes,
  commercialConditions,
  executionTypes,
  isRuralKind,
  kindGroup,
  legacyKinds,
  legalStatuses,
  propertyAges,
  propertyTypeGroups,
  ruralInfrastructure,
  ruralWater,
  soilAptitudes,
  urbanAmenities,
  type Option,
} from "@/lib/catalog";

/** Casillas para listas de opciones del editor. */
function Checks({ label, options, value, onChange }: { label: string; options: Option[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="span-2 editor-checks">
      <span>{label}</span>
      <div>
        {options.map((o) => (
          <label key={o.id} className="check">
            <input
              type="checkbox"
              checked={value.includes(o.id)}
              onChange={() => onChange(value.includes(o.id) ? value.filter((v) => v !== o.id) : [...value, o.id])}
            />{" "}
            {o.label}
          </label>
        ))}
      </div>
    </div>
  );
}

type Leaflet = typeof import("leaflet");

/** Mapa para marcar la ubicación de la publicación (opcional). */
function LocationPicker({
  province,
  lat,
  lng,
  onChange,
}: {
  province: string;
  lat: string;
  lng: string;
  onChange: (lat: string, lng: string) => void;
}) {
  const { L } = useT();
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const marker = useRef<CircleMarker | null>(null);
  const lib = useRef<Leaflet | null>(null);
  const [ready, setReady] = useState(false);
  const change = useRef(onChange);
  change.current = onChange;

  useEffect(() => {
    if (!box.current || map.current) return;
    let cancelled = false;
    (async () => {
      const leaflet = (await import("leaflet")).default;
      if (cancelled || !box.current) return;
      lib.current = leaflet;
      const m = leaflet.map(box.current, { scrollWheelZoom: false }).setView([-34.6, -64], 4);
      leaflet
        .tileLayer(
          "https://wms.ign.gob.ar/geoserver/gwc/service/tms/1.0.0/capabaseargenmap@EPSG%3A3857@png/{z}/{x}/{-y}.png",
          {
            maxZoom: 18,
            attribution:
              '<a href="https://www.ign.gob.ar/" target="_blank" rel="noopener noreferrer">Instituto Geográfico Nacional</a>',
          },
        )
        .addTo(m);
      m.on("click", (e) => change.current(e.latlng.lat.toFixed(6), e.latlng.lng.toFixed(6)));
      map.current = m;
      setReady(true);
    })();
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Sin punto marcado: encuadra la provincia elegida.
  useEffect(() => {
    if (!ready || !province || lat) return;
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
  }, [ready, province, lat]);

  useEffect(() => {
    const m = map.current;
    const leaflet = lib.current;
    if (!ready || !m || !leaflet) return;
    marker.current?.remove();
    marker.current = null;
    if (lat && lng) {
      const point: [number, number] = [Number(lat), Number(lng)];
      marker.current = leaflet
        .circleMarker(point, { radius: 9, color: "#fff", weight: 2, fillColor: "#183e35", fillOpacity: 1 })
        .addTo(m);
      if (!m.getBounds().contains(point)) m.setView(point, 13);
    }
  }, [ready, lat, lng]);

  return L(
    <div className="location-picker">
      <span className="location-picker-label">Ubicación en el mapa (opcional)</span>
      <small>
        Tocá el mapa para marcar la ubicación. Solo las publicaciones con ubicación aparecen en el mapa de la provincia.
      </small>
      <div ref={box} className="location-picker-map" role="application" aria-label="Mapa para marcar la ubicación" />
      {lat && lng ? (
        <p className="location-picker-value">
          <span data-no-translate="true">
            {Number(lat).toFixed(5)}, {Number(lng).toFixed(5)}
          </span>{" "}
          <button type="button" onClick={() => onChange("", "")}>
            Quitar ubicación
          </button>
        </p>
      ) : (
        <p className="location-picker-value">Sin ubicación marcada.</p>
      )}
    </div>,
  );
}

type Draft = {
  title: string;
  description: string;
  operation: string;
  kind: string;
  province: string;
  locality: string;
  address: string;
  price: string;
  currency: string;
  priceOnRequest: boolean;
  surfaceTotal: string;
  surfaceCovered: string;
  rooms: string;
  bathrooms: string;
  auctionUrl: string;
  auctionDate: string;
  organizer: string;
  contactPhone: string;
  contactEmail: string;
  lat: string;
  lng: string;
  barrio: string;
  conditions: string[];
  bedrooms: string;
  garages: string;
  amenities: string[];
  soil: string[];
  infrastructure: string[];
  water: string[];
  age: string;
  legal: string;
  auctionEnd: string;
  auctionCategory: string;
  executionType: string;
  baseMode: string;
  auctionPlace: string;
  organizerLicense: string;
  organizerCollege: string;
};

const emptyDraft: Draft = {
  title: "",
  description: "",
  operation: "venta",
  kind: "casa",
  province: "",
  locality: "",
  address: "",
  price: "",
  currency: "USD",
  priceOnRequest: false,
  surfaceTotal: "",
  surfaceCovered: "",
  rooms: "",
  bathrooms: "",
  auctionUrl: "",
  auctionDate: "",
  organizer: "",
  contactPhone: "",
  contactEmail: "",
  lat: "",
  lng: "",
  barrio: "",
  conditions: [],
  bedrooms: "",
  garages: "",
  amenities: [],
  soil: [],
  infrastructure: [],
  water: [],
  age: "",
  legal: "",
  auctionEnd: "",
  auctionCategory: "",
  executionType: "",
  baseMode: "con-base",
  auctionPlace: "",
  organizerLicense: "",
  organizerCollege: "",
};

/** Los campos se cargan en hectáreas; se guardan siempre en m². */
const toHectares = (kind: string, m2: string) => (isRuralKind(kind) && m2 ? String(Number(m2) / 10000) : m2);
const fromHectares = (kind: string, value: string) => (isRuralKind(kind) && value ? String(Math.round(Number(value) * 10000)) : value);
const localInput = isoToArgInput;

function toDraft(p: Property | null): Draft {
  if (!p) return { ...emptyDraft };
  const s = (v: unknown) => (v == null ? "" : String(v));
  return {
    barrio: s(p.barrio),
    conditions: p.conditions || [],
    bedrooms: s(p.bedrooms),
    garages: s(p.garages),
    amenities: p.amenities || [],
    soil: p.soil || [],
    infrastructure: p.infrastructure || [],
    water: p.water || [],
    age: s(p.age),
    legal: s(p.legal),
    auctionEnd: localInput(p.auctionEnd),
    auctionCategory: s(p.auctionCategory),
    executionType: s(p.executionType),
    baseMode: s(p.baseMode) || "con-base",
    auctionPlace: s(p.auctionPlace),
    organizerLicense: s(p.organizerLicense),
    organizerCollege: s(p.organizerCollege),
    title: p.title,
    description: p.description,
    operation: p.operation,
    kind: p.kind,
    province: p.province,
    locality: p.locality,
    address: s(p.address),
    price: s(p.price),
    currency: p.currency,
    priceOnRequest: p.priceOnRequest,
    surfaceTotal: toHectares(p.kind, s(p.surfaceTotal)),
    surfaceCovered: s(p.surfaceCovered),
    rooms: s(p.rooms),
    bathrooms: s(p.bathrooms),
    auctionUrl: s(p.auctionUrl),
    auctionDate: localInput(p.auctionDate),
    organizer: s(p.organizer),
    contactPhone: s(p.contactPhone),
    contactEmail: s(p.contactEmail),
    lat: s(p.lat),
    lng: s(p.lng),
  };
}

/** Alta y edición de una publicación (Mi cuenta y panel de administración). */
export default function PropertyEditor({
  item,
  onSaved,
  onClose,
}: {
  item: Property | null;
  onSaved: (p: Property) => void;
  onClose: () => void;
}) {
  const { L } = useT();
  const [current, setCurrent] = useState<Property | null>(item);
  const [draft, setDraft] = useState<Draft>(() => toDraft(item));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft({ ...draft, [key]: value });

  function updated(p: Property, text?: string) {
    setCurrent(p);
    onSaved(p);
    if (text) setMessage(text);
  }

  async function save(e?: FormEvent) {
    e?.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const data = {
        ...draft,
        surfaceTotal: fromHectares(draft.kind, draft.surfaceTotal),
        auctionDate: argInputToIso(draft.auctionDate),
        auctionEnd: argInputToIso(draft.auctionEnd),
      };
      const res = current
        ? await fetch("/api/properties/" + current.id, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "guardar", data }),
          })
        : await fetch("/api/properties", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          });
      const json = await res.json();
      if (!res.ok) throw Error(json.error);
      updated(json.item, json.message);
      return json.item as Property;
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "No se pudo guardar.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function upload(files: FileList | null) {
    if (!files?.length || !current) return;
    setBusy(true);
    setMessage("Subiendo fotos…");
    const form = new FormData();
    [...files].forEach((f) => form.append("files", f));
    try {
      const res = await fetch("/api/properties/" + current.id + "/images", { method: "POST", body: form });
      const json = await res.json();
      if (json.item) updated(json.item);
      setMessage(json.message || json.error || "");
    } catch {
      setMessage("No se pudieron subir las fotos.");
    } finally {
      setBusy(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function removeImage(imageId: string) {
    if (!current) return;
    const res = await fetch("/api/properties/" + current.id + "/images?imageId=" + imageId, { method: "DELETE" });
    const json = await res.json();
    if (json.item) updated(json.item);
  }

  async function moveImage(index: number, step: number) {
    if (!current) return;
    const order = current.images.map((i) => i.id);
    const target = index + step;
    if (target < 0 || target >= order.length) return;
    [order[index], order[target]] = [order[target], order[index]];
    const res = await fetch("/api/properties/" + current.id + "/images", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order }),
    });
    const json = await res.json();
    if (json.item) updated(json.item);
  }

  async function sendToReview() {
    const saved = await save();
    if (!saved) return;
    setBusy(true);
    try {
      const res = await fetch("/api/properties/" + saved.id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "enviar" }),
      });
      const json = await res.json();
      if (!res.ok) throw Error(json.error);
      updated(json.item, "Enviada a revisión. Te avisamos por email cuando esté publicada.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "No se pudo enviar.");
    } finally {
      setBusy(false);
    }
  }

  const status = current?.status;

  return L(
    <section className="editor">
      <button type="button" className="back-link" onClick={onClose}>
        <ArrowLeft size={16} /> Volver a mis publicaciones
      </button>
      <div className="editor-head">
        <h2>{current ? "Editar publicación" : "Nueva publicación"}</h2>
        {status && <span className={"status-pill status-" + status}>{statusLabels[status]}</span>}
      </div>
      {current?.rejectReason && status === "rechazada" && (
        <p className="info-bar">
          Motivo: <span data-no-translate="true">{current.rejectReason}</span>
        </p>
      )}
      <form onSubmit={save} className="editor-form">
        <fieldset>
          <legend>1. Datos principales</legend>
          <label className="span-2">
            Título
            <input
              value={draft.title}
              onChange={(e) => set("title", e.target.value)}
              required
              minLength={5}
              maxLength={140}
              placeholder="Ej.: Nave industrial de 1.200 m² en Villa Mercedes"
            />
          </label>
          <label>
            Operación
            <select value={draft.operation} onChange={(e) => set("operation", e.target.value)}>
              {operations.map((o) => (
                <option key={o} value={o}>
                  {operationLabels[o]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Tipo
            <select value={draft.kind} onChange={(e) => set("kind", e.target.value)}>
              {propertyTypeGroups.map((g) => (
                <optgroup key={g.id} label={g.label}>
                  {g.options.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.label}
                    </option>
                  ))}
                </optgroup>
              ))}
              {(legacyKinds[draft.kind] || draft.kind === "inmueble" || draft.kind === "maquinaria") && (
                <option value={draft.kind}>{kindLabels[draft.kind]}</option>
              )}
            </select>
          </label>
          <label className="span-2">
            Descripción
            <textarea
              value={draft.description}
              onChange={(e) => set("description", e.target.value)}
              required
              minLength={20}
              maxLength={6000}
              rows={7}
              placeholder="Características, servicios, accesos, estado, documentación…"
            />
          </label>
        </fieldset>
        {draft.operation === "subasta" && (
          <fieldset>
            <legend>Datos de la subasta</legend>
            <p className="fine-print span-2">
              TERRAGLOBAL difunde la subasta: los interesados participan en la plataforma del organizador.
            </p>
            <label className="span-2">
              Enlace a la subasta
              <input
                type="url"
                value={draft.auctionUrl}
                onChange={(e) => set("auctionUrl", e.target.value)}
                required
                placeholder="https://"
                maxLength={500}
              />
            </label>
            <label>
              Fecha y hora de inicio (hora argentina)
              <input type="datetime-local" value={draft.auctionDate} onChange={(e) => set("auctionDate", e.target.value)} />
            </label>
            <label>
              Fecha y hora de cierre (hora argentina)
              <input type="datetime-local" value={draft.auctionEnd} onChange={(e) => set("auctionEnd", e.target.value)} />
            </label>
            <label>
              Categoría del bien
              <select value={draft.auctionCategory} onChange={(e) => set("auctionCategory", e.target.value)}>
                <option value="">Según el tipo de propiedad</option>
                {auctionCategories.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Tipo de ejecución
              <select value={draft.executionType} onChange={(e) => set("executionType", e.target.value)}>
                <option value="">Sin indicar</option>
                {executionTypes.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Modalidad
              <select value={draft.baseMode} onChange={(e) => set("baseMode", e.target.value)}>
                {baseModes.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Dirección del remate (si es presencial)
              <input value={draft.auctionPlace} onChange={(e) => set("auctionPlace", e.target.value)} maxLength={200} />
            </label>
            <label>
              Organizador / martillero
              <input value={draft.organizer} onChange={(e) => set("organizer", e.target.value)} maxLength={140} />
            </label>
            <label>
              Matrícula
              <input value={draft.organizerLicense} onChange={(e) => set("organizerLicense", e.target.value)} maxLength={60} />
            </label>
            <label className="span-2">
              Colegio profesional
              <input value={draft.organizerCollege} onChange={(e) => set("organizerCollege", e.target.value)} maxLength={140} />
            </label>
          </fieldset>
        )}
        <fieldset>
          <legend>2. Ubicación</legend>
          <label>
            Provincia
            <select value={draft.province} onChange={(e) => set("province", e.target.value)} required>
              <option value="" disabled>
                Elegí una provincia
              </option>
              {provinces.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Localidad
            <input value={draft.locality} onChange={(e) => set("locality", e.target.value)} required maxLength={100} />
          </label>
          <label>
            Barrio / zona (opcional)
            <input value={draft.barrio} onChange={(e) => set("barrio", e.target.value)} maxLength={100} />
          </label>
          <label>
            Dirección o referencia (opcional)
            <input value={draft.address} onChange={(e) => set("address", e.target.value)} maxLength={200} />
          </label>
          <div className="span-2">
            <LocationPicker
              province={draft.province}
              lat={draft.lat}
              lng={draft.lng}
              onChange={(lat, lng) => setDraft((d) => ({ ...d, lat, lng }))}
            />
          </div>
        </fieldset>
        <fieldset>
          <legend>3. Precio y superficie</legend>
          <label>
            {draft.operation === "subasta" ? "Precio base" : "Precio"}
            <input
              type="number"
              min="0"
              value={draft.price}
              onChange={(e) => set("price", e.target.value)}
              disabled={draft.priceOnRequest}
              required={!draft.priceOnRequest}
            />
          </label>
          <label>
            Moneda
            <select value={draft.currency} onChange={(e) => set("currency", e.target.value)}>
              <option>USD</option>
              <option>ARS</option>
            </select>
          </label>
          <label className="check span-2">
            <input
              type="checkbox"
              checked={draft.priceOnRequest}
              onChange={(e) => set("priceOnRequest", e.target.checked)}
            />{" "}
            Consultar precio (no mostrarlo)
          </label>
          <Checks label="Condiciones comerciales" options={commercialConditions} value={draft.conditions} onChange={(v) => set("conditions", v)} />
          <label>
            Superficie total ({isRuralKind(draft.kind) ? "hectáreas" : "m²"})
            <input type="number" min="0" step="any" value={draft.surfaceTotal} onChange={(e) => set("surfaceTotal", e.target.value)} />
          </label>
          <label>
            Superficie cubierta (m²)
            <input
              type="number"
              min="0"
              value={draft.surfaceCovered}
              onChange={(e) => set("surfaceCovered", e.target.value)}
            />
          </label>
          <label>
            Ambientes
            <input type="number" min="0" value={draft.rooms} onChange={(e) => set("rooms", e.target.value)} />
          </label>
          <label>
            Dormitorios
            <input type="number" min="0" value={draft.bedrooms} onChange={(e) => set("bedrooms", e.target.value)} />
          </label>
          <label>
            Baños
            <input type="number" min="0" value={draft.bathrooms} onChange={(e) => set("bathrooms", e.target.value)} />
          </label>
          <label>
            Cocheras
            <input type="number" min="0" value={draft.garages} onChange={(e) => set("garages", e.target.value)} />
          </label>
          {kindGroup(draft.kind)?.scope === "rural" ? (
            <>
              <Checks label="Aptitud del suelo" options={soilAptitudes} value={draft.soil} onChange={(v) => set("soil", v)} />
              <Checks label="Infraestructura" options={ruralInfrastructure} value={draft.infrastructure} onChange={(v) => set("infrastructure", v)} />
              <Checks label="Recursos hídricos y acceso" options={ruralWater} value={draft.water} onChange={(v) => set("water", v)} />
            </>
          ) : (
            <Checks label="Comodidades" options={urbanAmenities} value={draft.amenities} onChange={(v) => set("amenities", v)} />
          )}
          <label>
            Antigüedad
            <select value={draft.age} onChange={(e) => set("age", e.target.value)}>
              <option value="">Sin indicar</option>
              {propertyAges.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Situación jurídica
            <select value={draft.legal} onChange={(e) => set("legal", e.target.value)}>
              <option value="">Sin indicar</option>
              {legalStatuses.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </fieldset>
        <fieldset>
          <legend>4. Contacto para interesados</legend>
          <label>
            WhatsApp / teléfono
            <input
              value={draft.contactPhone}
              onChange={(e) => set("contactPhone", e.target.value)}
              maxLength={40}
              placeholder="+54 9 …"
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={draft.contactEmail}
              onChange={(e) => set("contactEmail", e.target.value)}
              maxLength={191}
            />
          </label>
        </fieldset>
        <fieldset>
          <legend>5. Fotos</legend>
          {current ? (
            <div className="span-2">
              <div className="photo-grid">
                {current.images.map((img, i) => (
                  <figure key={img.id}>
                    <img src={img.url} alt="" />
                    {i === 0 && <span className="badge">Portada</span>}
                    <div>
                      <button type="button" aria-label="Mover a la izquierda" onClick={() => moveImage(i, -1)} disabled={i === 0}>
                        <ArrowLeft size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label="Mover a la derecha"
                        onClick={() => moveImage(i, 1)}
                        disabled={i === current.images.length - 1}
                      >
                        <ArrowRight size={14} />
                      </button>
                      <button type="button" aria-label="Eliminar foto" onClick={() => removeImage(img.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </figure>
                ))}
                <button type="button" className="photo-add" onClick={() => fileInput.current?.click()} disabled={busy}>
                  <Upload size={22} />
                  Agregar fotos
                </button>
              </div>
              <input
                ref={fileInput}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                hidden
                onChange={(e) => upload(e.target.files)}
              />
              <p className="fine-print">JPG, PNG o WEBP · hasta 8 MB cada una · máximo 20. La primera es la portada.</p>
            </div>
          ) : (
            <p className="fine-print span-2">Guardá el borrador para poder subir fotos.</p>
          )}
        </fieldset>
        <div className="editor-actions">
          <button className="secondary" disabled={busy}>
            <Save size={16} /> Guardar
          </button>
          {(!status || ["borrador", "rechazada", "vencida", "pausada"].includes(status)) && (
            <button type="button" className="primary" disabled={busy || !current} onClick={sendToReview}>
              <Send size={16} /> Enviar a revisión
            </button>
          )}
          {status === "publicada" && current && (
            <a className="button-link" href={"/propiedades/" + current.slug} target="_blank">
              <Eye size={16} /> Ver publicada
            </a>
          )}
        </div>
        {message && (
          <p className="form-message" role="status">
            {message}
          </p>
        )}
      </form>
    </section>,
  );
}
