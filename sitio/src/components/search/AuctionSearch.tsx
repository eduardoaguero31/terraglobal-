"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { CalendarClock, ExternalLink, FileText, Gavel, ImageOff, MapPin, MessageCircle, Send, UserRound, Video } from "lucide-react";
import { useT } from "@/lib/site";
import {
  auctionCategories,
  auctionStates,
  baseModes,
  executionTypes,
  fold,
  kindGroup,
  labelOf,
} from "@/lib/catalog";
import { seedProperties, type Property } from "@/lib/properties";
import type { Locality } from "@/lib/directory-data";
import { priceText } from "@/components/PropertyCard";
import { whatsappLink } from "@/components/SiteShell";
import { Chips, LeadForm, Modal, Range, Results, SearchForm } from "@/components/search/SearchKit";
import { localityOptions, useProvinceListings } from "@/components/search/listings";
import { argInputToIso } from "@/lib/dates";

/** Estado en singular para la etiqueta de cada subasta. */
const stateBadge: Record<string, string> = { "en-curso": "En curso", proximas: "Próxima a iniciar", finalizadas: "Finalizada" };

/** Estado según la fecha de inicio y cierre (sin cierre, se toma un día desde el inicio). */
export function auctionState(p: Property, now: number) {
  const start = p.auctionDate ? Date.parse(p.auctionDate) : NaN;
  if (Number.isNaN(start)) return "proximas";
  const end = p.auctionEnd ? Date.parse(p.auctionEnd) : start + 864e5;
  if (now < start) return "proximas";
  if (now <= end) return "en-curso";
  return "finalizadas";
}

export function auctionCategory(p: Property) {
  if (p.auctionCategory) return p.auctionCategory;
  if (p.kind === "maquinaria") return "maquinaria";
  const g = kindGroup(p.kind)?.id;
  if (g === "rural") return "campos";
  if (g === "fondos" || p.kind === "industria" || p.kind === "parque-industrial") return "industriales";
  return "inmuebles-urbanos";
}

/** Fecha y hora en horario argentino, igual para todos los visitantes. */
export const auctionDate = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleString("es-AR", { dateStyle: "long", timeStyle: "short", timeZone: "America/Argentina/Buenos_Aires" })
    : "";

type Filters = { state: string; categories: string[]; execution: string; locality: string; currency: string; min: string; max: string };
const empty: Filters = { state: "", categories: [], execution: "", locality: "", currency: "USD", min: "", max: "" };
const seedIds = new Set(seedProperties.map((p) => p.id));

function StateBadge({ p, now }: { p: Property; now: number | null }) {
  if (now === null) return null;
  const s = auctionState(p, now);
  return <span className={"badge tg-state tg-state-" + s}>{stateBadge[s]}</span>;
}

/** Ficha completa de la subasta (lo que ve el comprador o interesado). */
function AuctionDetail({ p, now, provinceName }: { p: Property; now: number | null; provinceName: string }) {
  const { L, t } = useT();
  const [contact, setContact] = useState(false);
  const [photo, setPhoto] = useState(0);
  const image = p.images[photo]?.url;
  const rows: [string, string][] = [
    ["Inicio", auctionDate(p.auctionDate)],
    ["Cierre", auctionDate(p.auctionEnd)],
    ["Base de salida", p.baseMode === "sin-base" ? "Sin base" : priceText(p, "es")],
    ["Modalidad", labelOf(baseModes, p.baseMode) || (p.price ? "Con base" : "")],
    ["Tipo de ejecución", labelOf(executionTypes, p.executionType)],
    ["Categoría del bien", labelOf(auctionCategories, auctionCategory(p))],
    ["Dónde se realiza", p.auctionPlace ? "Presencial: " + p.auctionPlace : p.auctionUrl ? "Web externa" : ""],
  ];
  const organizer: [string, string][] = [
    ["Nombre", p.organizer || ""],
    ["Matrícula", p.organizerLicense || ""],
    ["Colegio profesional", p.organizerCollege || ""],
    ["Teléfono", p.contactPhone || ""],
    ["Email", p.contactEmail || ""],
  ];
  return L(
    <div className="tg-detail">
      <div className="tg-detail-media">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={p.title} />
        ) : (
          <span className="property-noimage">
            <ImageOff size={28} />
          </span>
        )}
        {p.images.length > 1 && (
          <div className="tg-thumbs">
            {p.images.map((img, i) => (
              <button key={img.id} type="button" aria-pressed={i === photo} onClick={() => setPhoto(i)} aria-label={"Foto " + (i + 1)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="tg-detail-tags">
        <StateBadge p={p} now={now} />
        <span className="badge auction">
          <Gavel size={12} /> {labelOf(auctionCategories, auctionCategory(p))}
        </span>
      </div>
      <p className="tg-detail-place">
        <MapPin size={15} />
        <span>
          <span data-no-translate="true">{[p.address, p.locality].filter(Boolean).join(", ")}</span>, {provinceName}
        </span>
      </p>
      <p className="pre" data-no-translate="true">
        {p.description}
      </p>
      {p.videoUrl && (
        <a className="tg-inline-link" href={p.videoUrl} target="_blank" rel="noopener noreferrer">
          <Video size={15} /> Ver video del bien
        </a>
      )}
      <h3>Datos de la subasta</h3>
      <dl className="tg-dl">
        {rows
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
      </dl>
      <h3>Martillero / organizador</h3>
      <dl className="tg-dl">
        {organizer
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd data-no-translate="true">{v}</dd>
            </div>
          ))}
      </dl>
      {!!p.documents?.length && (
        <>
          <h3>Documentación adjunta</h3>
          <ul className="tg-docs">
            {p.documents.map((d) => (
              <li key={d.id}>
                <a href={d.url} download={d.name} target="_blank" rel="noopener noreferrer">
                  <FileText size={16} /> <span data-no-translate="true">{d.name}</span>
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="tg-detail-actions">
        {p.auctionUrl && (
          <a className="primary button-link" href={p.auctionUrl} target="_blank" rel="noopener noreferrer">
            Ir a la subasta / Ofertar <ExternalLink size={16} />
          </a>
        )}
        <button type="button" className="button-link" aria-expanded={contact} onClick={() => setContact(!contact)}>
          <UserRound size={16} /> Contactar al martillero / organizador
        </button>
        {p.contactPhone && (
          <a
            className="button-link whatsapp primary"
            href={whatsappLink(p.contactPhone, t("Hola, consulto por la subasta publicada en TERRAGLOBAL:") + " " + p.title)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle size={16} /> WhatsApp
          </a>
        )}
        {seedIds.has(p.id) && (
          <a className="button-link" href={"/propiedades/" + p.slug}>
            Ver página de la publicación
          </a>
        )}
      </div>
      {contact && (
        <LeadForm
          topic="Consulta por subasta"
          subject={p.title + " (" + (p.organizer || "organizador") + ")"}
          province={provinceName}
          placeholder="Ej.: quiero saber cómo participar, si se puede visitar el bien o pedir más documentación."
        />
      )}
      <p className="fine-print">
        La subasta la realiza el martillero u organizador en su plataforma o en el lugar indicado, con sus propias condiciones.
        TERRAGLOBAL solo la difunde.
      </p>
    </div>,
  );
}

function AuctionCard({ p, now, onOpen }: { p: Property; now: number | null; onOpen: () => void }) {
  const { L } = useT();
  const image = p.images[0]?.url;
  return L(
    <article className="property-card tg-auction-card">
      <button type="button" className="property-image" onClick={onOpen} aria-label={"Ver ficha: " + p.title}>
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" loading="lazy" />
        ) : (
          <span className="property-noimage">
            <ImageOff size={28} />
          </span>
        )}
        <StateBadge p={p} now={now} />
      </button>
      <div className="property-content">
        <small>
          <MapPin size={13} /> <span data-no-translate="true">{p.locality}</span> · {labelOf(auctionCategories, auctionCategory(p))}
        </small>
        <h3 data-no-translate="true">{p.title}</h3>
        <ul className="tg-meta">
          {p.auctionDate && (
            <li>
              <CalendarClock size={14} /> Inicio: {auctionDate(p.auctionDate)}
            </li>
          )}
          {p.auctionEnd && (
            <li>
              <CalendarClock size={14} /> Cierre: {auctionDate(p.auctionEnd)}
            </li>
          )}
          {p.executionType && (
            <li>
              <Gavel size={14} /> {labelOf(executionTypes, p.executionType)}
            </li>
          )}
          {p.organizer && (
            <li>
              <UserRound size={14} /> <span data-no-translate="true">{p.organizer}</span>
            </li>
          )}
        </ul>
        <div className="price-row">
          <div>
            <small>{p.baseMode === "sin-base" ? "Modalidad" : "Base de salida"}</small>
            <strong>{p.baseMode === "sin-base" ? "Sin base" : priceText(p, "es")}</strong>
          </div>
          <button type="button" className="button-link" onClick={onOpen}>
            Ver ficha
          </button>
        </div>
        {p.auctionUrl && (
          <a className="primary button-link tg-card-cta" href={p.auctionUrl} target="_blank" rel="noopener noreferrer">
            Ir a la subasta / Ofertar <ExternalLink size={15} />
          </a>
        )}
      </div>
    </article>,
  );
}

type AuctionDraft = {
  organizer: string;
  organizerLicense: string;
  organizerCollege: string;
  contactPhone: string;
  contactEmail: string;
  executionType: string;
  auctionCategory: string;
  auctionDate: string;
  auctionEnd: string;
  where: "web" | "presencial";
  auctionUrl: string;
  auctionPlace: string;
  title: string;
  locality: string;
  description: string;
  baseMode: string;
  price: string;
  currency: string;
  videoUrl: string;
};

const emptyAuction: AuctionDraft = {
  organizer: "",
  organizerLicense: "",
  organizerCollege: "",
  contactPhone: "",
  contactEmail: "",
  executionType: "judicial",
  auctionCategory: "inmuebles-urbanos",
  auctionDate: "",
  auctionEnd: "",
  where: "web",
  auctionUrl: "",
  auctionPlace: "",
  title: "",
  locality: "",
  description: "",
  baseMode: "con-base",
  price: "",
  currency: "ARS",
  videoUrl: "",
};

/** "Publicar mi subasta": la solicitud queda pendiente hasta que la apruebe un administrador. */
function PublishAuction({ province, provinceName, localities }: { province: string; provinceName: string; localities: string[] }) {
  const { L } = useT();
  const [d, setD] = useState<AuctionDraft>(emptyAuction);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);
  const photos = useRef<HTMLInputElement>(null);
  const docs = useRef<HTMLInputElement>(null);
  const set = <K extends keyof AuctionDraft>(k: K, v: AuctionDraft[K]) => setD((x) => ({ ...x, [k]: v }));

  async function send(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const data = {
      ...d,
      province,
      auctionDate: argInputToIso(d.auctionDate),
      auctionEnd: argInputToIso(d.auctionEnd),
      auctionUrl: d.where === "web" ? d.auctionUrl : "",
      auctionPlace: d.where === "presencial" ? d.auctionPlace : "",
    };
    const form = new FormData();
    form.append("data", JSON.stringify(data));
    [...(photos.current?.files || [])].forEach((f) => form.append("photos", f));
    [...(docs.current?.files || [])].forEach((f) => form.append("documents", f));
    try {
      const res = await fetch("/api/auctions", { method: "POST", body: form });
      const json = await res.json();
      if (!res.ok) throw Error(json.error);
      setMessage(json.message);
      setDone(true);
      setD(emptyAuction);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "No se pudo enviar la subasta.");
    } finally {
      setBusy(false);
    }
  }

  if (done)
    return L(
      <div className="tg-lead-done">
        <p className="form-message" role="status">
          {message}
        </p>
        <button type="button" className="button-link" onClick={() => setDone(false)}>
          Cargar otra subasta
        </button>
      </div>,
    );

  return L(
    <form className="editor-form tg-publish" onSubmit={send}>
      <p className="info-bar span-2">
        Para martilleros, bancos y empresas: cargá el remate y el equipo de TERRAGLOBAL lo revisa antes de publicarlo en{" "}
        {provinceName}.
      </p>
      <fieldset>
        <legend>1. Datos del organizador</legend>
        <label className="span-2">
          Nombre o razón social
          <input required maxLength={140} value={d.organizer} onChange={(e) => set("organizer", e.target.value)} />
        </label>
        <label>
          Matrícula profesional
          <input required maxLength={60} value={d.organizerLicense} onChange={(e) => set("organizerLicense", e.target.value)} />
        </label>
        <label>
          Colegio profesional (opcional)
          <input maxLength={140} value={d.organizerCollege} onChange={(e) => set("organizerCollege", e.target.value)} />
        </label>
        <label>
          Teléfono / WhatsApp
          <input required maxLength={40} placeholder="+54 9 …" value={d.contactPhone} onChange={(e) => set("contactPhone", e.target.value)} />
        </label>
        <label>
          Email
          <input type="email" required maxLength={191} value={d.contactEmail} onChange={(e) => set("contactEmail", e.target.value)} />
        </label>
      </fieldset>
      <fieldset>
        <legend>2. Datos de la subasta</legend>
        <label>
          Tipo de ejecución
          <select value={d.executionType} onChange={(e) => set("executionType", e.target.value)}>
            {executionTypes.map((x) => (
              <option key={x.id} value={x.id}>
                {x.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Categoría del bien
          <select value={d.auctionCategory} onChange={(e) => set("auctionCategory", e.target.value)}>
            {auctionCategories.map((x) => (
              <option key={x.id} value={x.id}>
                {x.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Fecha y hora del remate (inicio, hora argentina)
          <input type="datetime-local" required value={d.auctionDate} onChange={(e) => set("auctionDate", e.target.value)} />
        </label>
        <label>
          Cierre (opcional, hora argentina)
          <input type="datetime-local" min={d.auctionDate} value={d.auctionEnd} onChange={(e) => set("auctionEnd", e.target.value)} />
        </label>
        <div className="span-2">
          <Chips
            label="Dónde se realiza"
            options={[
              { id: "web", label: "Web externa" },
              { id: "presencial", label: "Presencial" },
            ]}
            value={d.where}
            onChange={(v: string) => set("where", (v || d.where) as AuctionDraft["where"])}
          />
        </div>
        {d.where === "web" ? (
          <label className="span-2">
            Link del evento (sitio del martillero o plataforma de la puja)
            <input type="url" required placeholder="https://" maxLength={500} value={d.auctionUrl} onChange={(e) => set("auctionUrl", e.target.value)} />
          </label>
        ) : (
          <label className="span-2">
            Dirección del remate
            <input required maxLength={200} value={d.auctionPlace} onChange={(e) => set("auctionPlace", e.target.value)} />
          </label>
        )}
      </fieldset>
      <fieldset>
        <legend>3. Carga del bien</legend>
        <label className="span-2">
          Título
          <input required minLength={5} maxLength={140} placeholder="Ej.: Casa de 3 dormitorios en Resistencia" value={d.title} onChange={(e) => set("title", e.target.value)} />
        </label>
        <label>
          Localidad
          <input required maxLength={100} list={"subasta-localidades-" + province} value={d.locality} onChange={(e) => set("locality", e.target.value)} />
          <datalist id={"subasta-localidades-" + province}>
            {localities.map((l) => (
              <option key={l} value={l} />
            ))}
          </datalist>
        </label>
        <label>
          Modalidad
          <select value={d.baseMode} onChange={(e) => set("baseMode", e.target.value)}>
            {baseModes.map((x) => (
              <option key={x.id} value={x.id}>
                {x.label}
              </option>
            ))}
          </select>
        </label>
        {d.baseMode === "con-base" && (
          <>
            <label>
              Base de salida
              <input type="number" min="0" required value={d.price} onChange={(e) => set("price", e.target.value)} />
            </label>
            <label>
              Moneda
              <select value={d.currency} onChange={(e) => set("currency", e.target.value)}>
                <option>ARS</option>
                <option>USD</option>
              </select>
            </label>
          </>
        )}
        <label className="span-2">
          Descripción del bien
          <textarea required minLength={20} maxLength={6000} rows={5} value={d.description} onChange={(e) => set("description", e.target.value)} />
        </label>
        <label className="span-2">
          Video (opcional)
          <input type="url" placeholder="https://" maxLength={500} value={d.videoUrl} onChange={(e) => set("videoUrl", e.target.value)} />
        </label>
        <label>
          Fotos (hasta 6)
          <input ref={photos} type="file" accept="image/jpeg,image/png,image/webp" multiple />
        </label>
        <label>
          Edictos, pliegos e informes (PDF)
          <input ref={docs} type="file" accept="application/pdf" multiple />
        </label>
      </fieldset>
      {message && (
        <p className="form-message span-2" role="alert">
          {message}
        </p>
      )}
      <div className="editor-actions">
        <button className="primary" disabled={busy}>
          <Send size={16} /> {busy ? "Enviando…" : "Enviar subasta a revisión"}
        </button>
      </div>
    </form>,
  );
}

/** Módulo de subastas de terceros de una provincia. */
export default function AuctionSearch({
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
  const auctions = useProvinceListings(province, "subastas", initial);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), []);
  const [draft, setDraft] = useState<Filters>(empty);
  const [applied, setApplied] = useState<Filters>(empty);
  const [open, setOpen] = useState<Property | null>(null);
  const [publish, setPublish] = useState(false);
  const results = useRef<HTMLDivElement>(null);
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const localityList = localityOptions(
    localities,
    auctions.map((p) => p.locality),
  );

  const matches = (p: Property, f: Filters) => {
    if (f.state && now !== null && auctionState(p, now) !== f.state) return false;
    if (f.categories.length && !f.categories.includes(auctionCategory(p))) return false;
    if (f.execution && p.executionType !== f.execution) return false;
    if (f.locality && fold(p.locality) !== fold(f.locality)) return false;
    if (f.min || f.max) {
      if (!p.price || p.currency !== f.currency) return false;
      if (f.min && p.price < Number(f.min)) return false;
      if (f.max && p.price > Number(f.max)) return false;
    }
    return true;
  };
  const count = auctions.filter((p) => matches(p, draft)).length;
  const found = useMemo(
    () =>
      auctions
        .filter((p) => matches(p, applied))
        .sort((a, b) => {
          // Primero las que están en curso o por empezar, por fecha; al final las finalizadas.
          const order = { "en-curso": 0, proximas: 1, finalizadas: 2 } as Record<string, number>;
          const sa = now === null ? 1 : order[auctionState(a, now)];
          const sb = now === null ? 1 : order[auctionState(b, now)];
          return sa - sb || Date.parse(a.auctionDate || "") - Date.parse(b.auctionDate || "");
        }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [auctions, applied, now],
  );

  return L(
    <div className="tg-module">
      <SearchForm
        title="Buscar subastas"
        buttonText="Buscar subastas"
        countText={"Ver " + (count === 1 ? "1 subasta" : count + " subastas") + " en " + name}
        onSearch={() => {
          setApplied(draft);
          results.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
        onClear={() => {
          setDraft(empty);
          setApplied(empty);
        }}
      >
        <div className="tg-grid">
          <fieldset className="tg-group">
            <legend>Estado y categoría</legend>
            <Chips label="Estado de la subasta" options={auctionStates} value={draft.state} onChange={(v: string) => set("state", v)} />
            <Chips label="Categoría del bien" options={auctionCategories} value={draft.categories} multiple onChange={(v: string[]) => set("categories", v)} />
          </fieldset>
          <fieldset className="tg-group">
            <legend>Ejecución, ubicación y base</legend>
            <Chips label="Tipo de ejecución" options={executionTypes} value={draft.execution} onChange={(v: string) => set("execution", v)} />
            <label className="tg-field">
              <span className="tg-label">Localidad / zona</span>
              <select value={draft.locality} onChange={(e) => set("locality", e.target.value)}>
                <option value="">Toda la provincia</option>
                {localityList.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <div className="tg-row">
              <Chips label="Moneda" options={["USD", "ARS"]} value={draft.currency} onChange={(v: string) => set("currency", v || "USD")} />
              <Range label={"Base de salida (" + draft.currency + ")"} min={draft.min} max={draft.max} onMin={(v) => set("min", v)} onMax={(v) => set("max", v)} />
            </div>
          </fieldset>
        </div>
      </SearchForm>
      <div className="tg-results-head" ref={results}>
        <h3>
          <Gavel size={20} /> {found.length === 1 ? "1 subasta" : found.length + " subastas"} en {name}
        </h3>
        <button type="button" className="primary" onClick={() => setPublish(true)}>
          <Gavel size={16} /> Publicar mi subasta
        </button>
      </div>
      <Results
        items={found}
        className="property-grid"
        render={(p) => <AuctionCard key={p.id} p={p} now={now} onOpen={() => setOpen(p)} />}
        empty={
          <>
            <Gavel size={28} />
            <p>{auctions.length ? "No hay subastas para estos filtros." : "Todavía no hay subastas publicadas en " + name + "."}</p>
            <button type="button" className="button-link" onClick={() => setPublish(true)}>
              Publicar mi subasta
            </button>
          </>
        }
      />
      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.title || ""} wide>
        {open && <AuctionDetail p={open} now={now} provinceName={name} />}
      </Modal>
      <Modal open={publish} onClose={() => setPublish(false)} title="Publicar mi subasta" wide>
        <PublishAuction province={province} provinceName={name} localities={localityList} />
      </Modal>
    </div>,
  );
}
