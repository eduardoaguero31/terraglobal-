"use client";

import { useMemo, useRef, useState } from "react";
import { BadgeCheck, Building, Building2, Car, Download, FileText, MapPin, MessageCircle, Search, ShieldCheck, Users, Waves } from "lucide-react";
import { useT } from "@/lib/site";
import { developmentAmenities, developmentStates, developmentTypes, fold, labelOf } from "@/lib/catalog";
import { developments, type Developer, type Development, type Locality } from "@/lib/directory-data";
import { formatPrice } from "@/lib/i18n";
import { Chips, DemoNotice, DemoTag, LeadForm, Modal, Monogram, Results, SearchForm, plural } from "@/components/search/SearchKit";

type Filters = { q: string; types: string[]; states: string[]; locality: string; financing: boolean };
const empty: Filters = { q: "", types: [], states: [], locality: "", financing: false };

const amenityIcon: Record<string, typeof Waves> = { piscina: Waves, sum: Users, seguridad: ShieldCheck, cocheras: Car };
const brochure = "/demo/documento-ejemplo.pdf";

function Progress({ d }: { d: Development }) {
  const { L } = useT();
  const text = d.state === "pozo" ? "En pozo" : d.state === "inmediata" ? "Posesión inmediata" : "Avance " + d.progress + "%";
  return L(
    <div className="tg-progress" aria-label={text}>
      <span>{text}</span>
      <div>
        <i style={{ width: Math.max(d.progress, 4) + "%" }} />
      </div>
    </div>,
  );
}

function DevelopmentCard({
  d,
  developer,
  onDeveloper,
  onPrices,
}: {
  d: Development;
  developer?: Developer;
  onDeveloper: () => void;
  onPrices: () => void;
}) {
  const { L, language } = useT();
  const [notice, setNotice] = useState(false);
  return L(
    <article className="property-card tg-dev-card">
      <div className="property-image tg-render">
        <Building size={42} />
        <small>Render de ejemplo</small>
        <span className="badge">{labelOf(developmentTypes, d.type)}</span>
      </div>
      <div className="property-content">
        <small>
          <MapPin size={13} /> <span data-no-translate="true">{d.locality}</span>
        </small>
        <h3 data-no-translate="true">{d.name}</h3>
        <p className="tg-dev-by">
          Desarrollado por{" "}
          <button type="button" className="tg-link" onClick={onDeveloper} data-no-translate="true">
            {developer?.name}
          </button>
        </p>
        <div className="tg-badges">
          <DemoTag />
          <span className="badge tg-verified">
            <BadgeCheck size={12} /> Desarrolladora verificada
          </span>
        </div>
        <Progress d={d} />
        <p className="tg-dev-units">{d.units.join(" · ")}</p>
        <ul className="tg-amenities" aria-label="Amenities">
          {d.amenities.map((a) => {
            const Icon = amenityIcon[a] ?? Building2;
            return (
              <li key={a} title={labelOf(developmentAmenities, a)}>
                <Icon size={16} /> {labelOf(developmentAmenities, a)}
              </li>
            );
          })}
        </ul>
        <div className="price-row">
          <div>
            <small>Precio orientativo desde</small>
            <strong>{formatPrice(d.priceFrom, "USD", language)}</strong>
          </div>
          {d.financing && <span className="badge auction">Financiación</span>}
        </div>
        <div className="tg-dev-actions">
          <button type="button" className="primary" onClick={onPrices}>
            <FileText size={16} /> Solicitar lista de precios
          </button>
          <a className="button-link" href={brochure} download={"Brochure " + d.name + ".pdf"}>
            <Download size={16} /> Brochure / planos PDF
          </a>
          <button type="button" className="button-link whatsapp primary" onClick={() => setNotice(true)}>
            <MessageCircle size={16} /> WhatsApp comercial
          </button>
        </div>
        {notice && <DemoNotice onClose={() => setNotice(false)} />}
      </div>
    </article>,
  );
}

function DeveloperProfile({ dev, projects }: { dev: Developer; projects: Development[] }) {
  const { L } = useT();
  return L(
    <div className="tg-detail">
      <div className="tg-profile-head">
        <Monogram name={dev.name} size={64} />
        <div>
          <p className="tg-profile-kind">Desarrolladora · trabaja desde {dev.since}</p>
          <div className="tg-badges">
            <DemoTag />
            <span className="badge tg-verified">
              <BadgeCheck size={12} /> Desarrolladora verificada
            </span>
          </div>
        </div>
      </div>
      <h3>Oficina presencial</h3>
      <p>
        <MapPin size={15} /> <span data-no-translate="true">{dev.office}</span>
      </p>
      <h3>Trayectoria: obras entregadas</h3>
      <div className="tg-works">
        {dev.delivered.map((w) => (
          <figure key={w.name + w.year}>
            <span>
              <Building2 size={26} />
            </span>
            <figcaption>
              <strong data-no-translate="true">{w.name}</strong>
              <small>
                <span data-no-translate="true">{w.locality}</span> · entregada en {w.year}
              </small>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="fine-print">Las fotos de las obras entregadas las carga la desarrolladora al registrarse.</p>
      <h3>Proyectos actuales</h3>
      <ul className="tg-project-list">
        {projects.map((p) => (
          <li key={p.id}>
            <strong data-no-translate="true">{p.name}</strong> · {labelOf(developmentTypes, p.type)} · <span data-no-translate="true">{p.locality}</span> ·{" "}
            {labelOf(developmentStates, p.state)}
          </li>
        ))}
      </ul>
    </div>,
  );
}

/** Buscador de desarrollos inmobiliarios de una provincia (vista comprador). */
export default function DevelopmentSearch({ province, name, localities }: { province: string; name: string; localities: Locality[] }) {
  const { L } = useT();
  const { items, developers } = useMemo(() => developments(province, name, localities), [province, name, localities]);
  const devOf = (id: string) => developers.find((d) => d.id === id);
  const [draft, setDraft] = useState<Filters>(empty);
  const [applied, setApplied] = useState<Filters>(empty);
  const [profile, setProfile] = useState<Developer | null>(null);
  const [prices, setPrices] = useState<Development | null>(null);
  const results = useRef<HTMLDivElement>(null);
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const matches = (d: Development, f: Filters) => {
    if (f.q) {
      const text = fold(d.name + " " + (devOf(d.developerId)?.name ?? ""));
      if (!fold(f.q).split(/\s+/).every((w) => text.includes(w))) return false;
    }
    if (f.types.length && !f.types.includes(d.type)) return false;
    if (f.states.length && !f.states.includes(d.state)) return false;
    if (f.locality && fold(d.locality) !== fold(f.locality)) return false;
    if (f.financing && !d.financing) return false;
    return true;
  };
  const count = items.filter((d) => matches(d, draft)).length;
  const found = useMemo(
    () => items.filter((d) => matches(d, applied)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, applied],
  );

  return L(
    <div className="tg-module">
      <SearchForm
        title="Buscar desarrollos inmobiliarios"
        buttonText="Buscar desarrollos"
        countText={"Ver " + plural(count, "desarrollo", "desarrollos") + " en " + name}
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
            <legend>Emprendimiento o desarrolladora</legend>
            <label className="tg-field tg-keyword">
              <span className="tg-label">Texto libre</span>
              <span className="pf-search">
                <Search size={16} />
                <input value={draft.q} onChange={(e) => set("q", e.target.value)} placeholder="Nombre del emprendimiento o de la desarrolladora" maxLength={80} />
              </span>
            </label>
          </fieldset>
          <fieldset className="tg-group">
            <legend>Tipo y estado de obra</legend>
            <Chips label="Tipo de desarrollo" options={developmentTypes} value={draft.types} multiple onChange={(v: string[]) => set("types", v)} />
            <Chips label="Estado de obra" options={developmentStates} value={draft.states} multiple onChange={(v: string[]) => set("states", v)} />
          </fieldset>
          <fieldset className="tg-group">
            <legend>Ubicación y financiación</legend>
            <label className="tg-field">
              <span className="tg-label">Ciudad / municipio</span>
              <select value={draft.locality} onChange={(e) => set("locality", e.target.value)}>
                <option value="">Toda la provincia</option>
                {localities
                  .map((l) => l.name)
                  .sort((a, b) => a.localeCompare(b, "es"))
                  .map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
              </select>
            </label>
            <label className="tg-check tg-check-big">
              <input type="checkbox" checked={draft.financing} onChange={(e) => set("financing", e.target.checked)} />
              Solo proyectos con pago en cuotas o anticipo
            </label>
          </fieldset>
        </div>
      </SearchForm>
      <div className="tg-results-head" ref={results}>
        <h3>
          <Building2 size={20} /> {plural(found.length, "desarrollo", "desarrollos")} en {name}
        </h3>
        <a className="button-link" href="/publicar">
          Publicar mi desarrollo
        </a>
      </div>
      <p className="tg-demo-line">
        <DemoTag /> Los desarrollos y desarrolladoras de esta sección son ejemplos para la demostración.
      </p>
      <Results
        items={found}
        className="property-grid"
        render={(d) => (
          <DevelopmentCard
            key={d.id}
            d={d}
            developer={devOf(d.developerId)}
            onDeveloper={() => setProfile(devOf(d.developerId) ?? null)}
            onPrices={() => setPrices(d)}
          />
        )}
        empty={
          <>
            <Building2 size={28} />
            <p>No hay desarrollos para estos filtros.</p>
          </>
        }
      />
      <Modal open={!!profile} onClose={() => setProfile(null)} title={profile?.name || ""} wide>
        {profile && <DeveloperProfile dev={profile} projects={items.filter((d) => d.developerId === profile.id)} />}
      </Modal>
      <Modal open={!!prices} onClose={() => setPrices(null)} title="Solicitar lista de precios">
        {prices && (
          <>
            <p>
              <strong data-no-translate="true">{prices.name}</strong> · <span data-no-translate="true">{devOf(prices.developerId)?.name}</span>
            </p>
            <LeadForm
              topic="Lista de precios de desarrollo"
              subject={prices.name + " (" + (devOf(prices.developerId)?.name ?? "") + ")"}
              province={name}
              placeholder="Ej.: me interesan las unidades de 2 dormitorios y las formas de pago."
              button="Pedir disponibilidad y precios"
              onDone={() => setPrices(null)}
            />
          </>
        )}
      </Modal>
    </div>,
  );
}
