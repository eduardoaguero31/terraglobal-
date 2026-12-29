"use client";

import { useMemo, useRef, useState } from "react";
import {
  BadgeCheck,
  Camera,
  Factory,
  Globe,
  Leaf,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Plane,
  Search,
  Send,
  Wrench,
} from "lucide-react";
import { useT } from "@/lib/site";
import { fold, groupLabelOf, industrialSectors, serviceCategories, tourismCategories, touristZones, type OptionGroup } from "@/lib/catalog";
import { industries, services, tourism, type DirectoryEntry, type GalleryPhoto, type Locality } from "@/lib/directory-data";
import RadiusMap from "@/components/search/RadiusMap";
import { DemoNotice, DemoTag, LeadForm, Modal, Monogram, MultiSelect, Results, SearchForm, directionsUrl, plural } from "@/components/search/SearchKit";

type Kind = "industrias" | "servicios" | "turismo";

const config: Record<
  Kind,
  {
    groups: OptionGroup[];
    title: string;
    button: string;
    one: string;
    many: string;
    keyword: string;
    placeholder: string;
    categoryLabel: string;
    locationLabel: string;
    contact: string;
    icon: typeof Factory;
  }
> = {
  industrias: {
    groups: industrialSectors,
    title: "Buscar en el directorio industrial",
    button: "Buscar industrias",
    one: "empresa industrial",
    many: "empresas industriales",
    keyword: "Empresa, marca, producto o servicio",
    placeholder: "Ej.: Lácteos, frigorífico, torno CNC",
    categoryLabel: "Sector / rama de actividad",
    locationLabel: "Localidad / municipio",
    contact: "Contactar",
    icon: Factory,
  },
  servicios: {
    groups: serviceCategories,
    title: "Buscar servicios",
    button: "Buscar servicios",
    one: "prestador de servicios",
    many: "prestadores de servicios",
    keyword: "Servicio o prestación",
    placeholder: "Ej.: piletero, electricista, plomero, fumigación",
    categoryLabel: "Categoría de servicio",
    locationLabel: "Localidad / municipio (zona de cobertura)",
    contact: "Contactar",
    icon: Wrench,
  },
  turismo: {
    groups: tourismCategories,
    title: "Buscar turismo y experiencias",
    button: "Buscar turismo",
    one: "opción de turismo",
    many: "opciones de turismo",
    keyword: "Complejo, atracción, restaurante o actividad",
    placeholder: "Ej.: cabañas, hotel boutique, pesca deportiva, glamping",
    categoryLabel: "Categoría turística",
    locationLabel: "Localidad / municipio / zona turística",
    contact: "Contactar / Reservar",
    icon: Plane,
  },
};

type Filters = { q: string; categories: string[]; place: string; park: string };
const empty: Filters = { q: "", categories: [], place: "", park: "" };

function Photo({ photo, alt }: { photo: GalleryPhoto; alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={photo.file} alt={alt} loading="lazy" />;
}

/** Botones de contacto de una ficha. En las fichas de ejemplo muestran un aviso. */
function ContactBar({ entry, kind, province }: { entry: DirectoryEntry; kind: Kind; province: string }) {
  const { L } = useT();
  const [notice, setNotice] = useState(false);
  const [lead, setLead] = useState(false);
  const demo = () => setNotice(true);
  const canVisit = kind === "industrias" || entry.office;
  return L(
    <>
      <div className="tg-detail-actions">
        <button type="button" className="primary button-link" aria-expanded={lead} onClick={() => setLead(!lead)}>
          <Send size={16} /> {config[kind].contact}
        </button>
        <button type="button" className="button-link whatsapp primary" onClick={demo}>
          <MessageCircle size={16} /> WhatsApp
        </button>
        <button type="button" className="button-link" onClick={demo}>
          <Mail size={16} /> Email
        </button>
        <button type="button" className="button-link" onClick={demo}>
          <Globe size={16} /> {kind === "industrias" ? "Sitio web" : "Sitio web / Redes"}
        </button>
        {canVisit && (
          <a className="button-link" href={directionsUrl(entry.lat, entry.lng)} target="_blank" rel="noopener noreferrer">
            <Navigation size={16} /> Cómo llegar
          </a>
        )}
      </div>
      {notice && <DemoNotice onClose={() => setNotice(false)} />}
      {lead && (
        <LeadForm
          topic={kind === "turismo" ? "Consulta o reserva de turismo" : kind === "industrias" ? "Consulta a empresa industrial" : "Consulta de servicio"}
          subject={entry.name + " · " + entry.locality}
          province={province}
          placeholder={kind === "turismo" ? "Ej.: fechas, cantidad de personas y lo que te interesa." : "Contanos qué necesitás."}
        />
      )}
    </>,
  );
}

function EntryDetail({ entry, kind, province, provinceSlug }: { entry: DirectoryEntry; kind: Kind; province: string; provinceSlug: string }) {
  const { L } = useT();
  const category = groupLabelOf(config[kind].groups, entry.category);
  return L(
    <div className="tg-detail">
      <div className="tg-profile-head">
        <Monogram name={entry.name} size={64} />
        <div>
          <p className="tg-profile-kind">
            {category} · <span data-no-translate="true">{entry.locality}</span>
          </p>
          <div className="tg-badges">
            <DemoTag />
            {entry.badges.map((b) => (
              <span key={b} className="badge tg-verified">
                {b.startsWith("Turismo") ? <Leaf size={12} /> : <BadgeCheck size={12} />} <span data-no-translate={b.startsWith("Parque") ? "true" : undefined}>{b}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
      <p>{entry.description}</p>
      {kind === "turismo" && entry.photo ? (
        <figure className="tg-detail-photo">
          <Photo photo={entry.photo} alt={entry.photo.caption || entry.name} />
          <figcaption>
            Foto ilustrativa de la zona{entry.photo.caption ? ": " : ""}
            <span data-no-translate="true">{entry.photo.caption}</span>
            {entry.photo.author && (
              <>
                {" "}
                · <span data-no-translate="true">{entry.photo.author}</span> ·{" "}
                <a href={entry.photo.sourceUrl} target="_blank" rel="noopener noreferrer">
                  {entry.photo.license}
                </a>
              </>
            )}
          </figcaption>
        </figure>
      ) : (
        <>
          <h3>{kind === "industrias" ? "Galería de planta y productos" : "Trabajos realizados y equipamiento"}</h3>
          <div className="tg-placeholder-gallery">
            {[1, 2, 3].map((n) => (
              <span key={n}>
                <Camera size={22} />
              </span>
            ))}
          </div>
          <p className="fine-print">Las fotos y videos los carga cada {kind === "industrias" ? "empresa" : "prestador"} al registrarse.</p>
        </>
      )}
      {!!entry.certifications?.length && (
        <>
          <h3>Certificaciones</h3>
          <ul className="tg-tags">
            {entry.certifications.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </>
      )}
      {!!entry.coverage?.length && (
        <>
          <h3>Zona de cobertura en {province}</h3>
          <ul className="tg-tags" data-no-translate="true">
            {entry.coverage.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </>
      )}
      {kind === "turismo" && (
        <>
          <h3>Ubicación</h3>
          <RadiusMap province={provinceSlug} points={[{ lat: entry.lat, lng: entry.lng, label: entry.name }]} zoom={11} className="tg-map small" />
        </>
      )}
      <ContactBar entry={entry} kind={kind} province={province} />
    </div>,
  );
}

function EntryCard({ entry, kind, onOpen }: { entry: DirectoryEntry; kind: Kind; onOpen: () => void }) {
  const { L } = useT();
  const category = groupLabelOf(config[kind].groups, entry.category);
  return L(
    <article className={"tg-card" + (kind === "turismo" ? " with-photo" : "")}>
      {kind === "turismo" && (
        <button type="button" className="tg-card-photo" onClick={onOpen} aria-label={"Ver ficha: " + entry.name}>
          {entry.photo ? <Photo photo={entry.photo} alt="" /> : <span className="property-noimage" />}
        </button>
      )}
      <div className="tg-card-body">
        <div className="tg-card-head">
          {kind !== "turismo" && <Monogram name={entry.name} />}
          <div>
            <h3 data-no-translate="true">{entry.name}</h3>
            <p>{category}</p>
            <small>
              <MapPin size={13} /> <span data-no-translate="true">{entry.locality}</span>
            </small>
          </div>
        </div>
        <div className="tg-badges">
          <DemoTag />
          {entry.badges.map((b) => (
            <span key={b} className="badge tg-verified">
              {b.startsWith("Turismo") ? <Leaf size={12} /> : <BadgeCheck size={12} />} <span data-no-translate={b.startsWith("Parque") ? "true" : undefined}>{b}</span>
            </span>
          ))}
        </div>
        <button type="button" className="button-link" onClick={onOpen}>
          Ver perfil
        </button>
      </div>
    </article>,
  );
}

/** Directorio con buscador: industrias, servicios o turismo de una provincia. */
export default function DirectorySearch({
  kind,
  province,
  name,
  localities,
  media = [],
}: {
  kind: Kind;
  province: string;
  name: string;
  localities: Locality[];
  media?: GalleryPhoto[];
}) {
  const { L } = useT();
  const c = config[kind];
  const { items, parks } = useMemo(() => {
    if (kind === "industrias") return industries(province, name, localities);
    if (kind === "servicios") return { items: services(province, name, localities), parks: [] as string[] };
    return { items: tourism(province, name, localities, media), parks: [] as string[] };
  }, [kind, province, name, localities, media]);
  const places =
    kind === "turismo"
      ? (touristZones[province] ?? []).map((z) => z.name)
      : localities.map((l) => l.name).sort((a, b) => a.localeCompare(b, "es"));
  const [draft, setDraft] = useState<Filters>(empty);
  const [applied, setApplied] = useState<Filters>(empty);
  const [open, setOpen] = useState<DirectoryEntry | null>(null);
  const results = useRef<HTMLDivElement>(null);
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const matches = (e: DirectoryEntry, f: Filters) => {
    if (f.q) {
      const text = fold([e.name, e.description, groupLabelOf(c.groups, e.category), ...e.keywords].join(" "));
      if (!fold(f.q).split(/\s+/).every((w) => text.includes(w))) return false;
    }
    if (f.categories.length && !f.categories.includes(e.category)) return false;
    if (f.place) {
      const where = kind === "servicios" ? e.coverage || [e.locality] : [e.locality];
      if (!where.some((w) => fold(w) === fold(f.place))) return false;
    }
    if (f.park === "fuera" && e.park) return false;
    if (f.park && f.park !== "fuera" && e.park !== f.park) return false;
    return true;
  };
  const count = items.filter((e) => matches(e, draft)).length;
  const found = useMemo(
    () => items.filter((e) => matches(e, applied)).sort((a, b) => a.name.localeCompare(b.name, "es")),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, applied],
  );
  const Icon = c.icon;

  return L(
    <div className="tg-module">
      <SearchForm
        title={c.title}
        buttonText={c.button}
        countText={"Ver " + plural(count, c.one, c.many) + " en " + name}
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
          <fieldset className="tg-group tg-wide">
            <legend>1. Búsqueda directa</legend>
            <label className="tg-field tg-keyword">
              <span className="tg-label">{c.keyword}</span>
              <span className="pf-search">
                <Search size={16} />
                <input value={draft.q} onChange={(e) => set("q", e.target.value)} placeholder={c.placeholder} maxLength={80} />
              </span>
            </label>
          </fieldset>
          <fieldset className="tg-group">
            <legend>2. {kind === "industrias" ? "Sector y rubro industrial" : kind === "servicios" ? "Rubro y categoría" : "Categoría y rubro turístico"}</legend>
            <MultiSelect label={c.categoryLabel} groups={c.groups} value={draft.categories} onChange={(v) => set("categories", v)} placeholder="Todos los rubros" />
          </fieldset>
          <fieldset className="tg-group">
            <legend>3. Ubicación local (dentro de {name})</legend>
            <label className="tg-field">
              <span className="tg-label">{c.locationLabel}</span>
              <select value={draft.place} onChange={(e) => set("place", e.target.value)}>
                <option value="">Toda la provincia</option>
                {places.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
            {kind === "industrias" && (
              <label className="tg-field">
                <span className="tg-label">Ubicación en parque industrial</span>
                <select value={draft.park} onChange={(e) => set("park", e.target.value)}>
                  <option value="">Todas</option>
                  {parks.map((p) => (
                    <option key={p} value={p}>
                      Radicadas en {p}
                    </option>
                  ))}
                  <option value="fuera">Fuera de parque industrial</option>
                </select>
              </label>
            )}
          </fieldset>
        </div>
      </SearchForm>
      <div className="tg-results-head" ref={results}>
        <h3>
          <Icon size={20} /> {plural(found.length, c.one, c.many)} en {name}
        </h3>
        <a className="button-link" href="/publicar">
          Sumar mi {kind === "turismo" ? "emprendimiento" : kind === "industrias" ? "empresa" : "servicio"}
        </a>
      </div>
      <p className="tg-demo-line">
        <DemoTag /> Las fichas de esta sección son ejemplos para la demostración: se reemplazan por las empresas reales a medida que se registren.
      </p>
      <Results
        items={found}
        render={(e) => <EntryCard key={e.id} entry={e} kind={kind} onOpen={() => setOpen(e)} />}
        empty={
          <>
            <Icon size={28} />
            <p>No hay resultados para estos filtros. Probá con menos filtros.</p>
          </>
        }
      />
      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.name || ""} wide>
        {open && <EntryDetail entry={open} kind={kind} province={name} provinceSlug={province} />}
      </Modal>
    </div>,
  );
}
