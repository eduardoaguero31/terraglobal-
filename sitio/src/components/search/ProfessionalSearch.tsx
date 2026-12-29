"use client";

import { useMemo, useRef, useState } from "react";
import { BadgeCheck, Globe, Mail, MapPin, MessageCircle, Phone, Users } from "lucide-react";
import { useT } from "@/lib/site";
import { fold, professions } from "@/lib/catalog";
import { professionals, type DirectoryEntry, type Locality } from "@/lib/directory-data";
import { DemoNotice, DemoTag, Monogram, Results, SearchForm } from "@/components/search/SearchKit";

type Filters = { text: string; profession: string; locality: string };
const empty: Filters = { text: "", profession: "", locality: "" };

const shortLabel = (id: string) => professions.find((p) => p.id === id)?.label.split(" / ")[0] ?? "";

function ProfessionalCard({ entry }: { entry: DirectoryEntry }) {
  const { L } = useT();
  const [notice, setNotice] = useState(false);
  const prof = professions.find((p) => p.id === entry.category);
  const person = entry.person!;
  const demo = () => setNotice(true);
  return L(
    <article className="tg-card tg-pro-card">
      <div className="tg-card-body">
        <div className="tg-card-head">
          <Monogram name={entry.name} size={58} />
          <div>
            <h3 data-no-translate="true">{entry.name}</h3>
            <p>{prof?.label.split(" / ")[0]}</p>
            <small>
              <MapPin size={13} /> <span data-no-translate="true">{entry.locality}</span>
            </small>
          </div>
        </div>
        <div className="tg-badges">
          <DemoTag />
          <span className="badge tg-verified">
            <BadgeCheck size={12} /> Matrícula oficial verificada
          </span>
          <span className="badge" data-no-translate="true">
            {person.license}
          </span>
        </div>
        {person.specialty && <p className="tg-pro-specialty">{person.specialty}</p>}
        <div className="tg-pro-actions">
          <button type="button" className="whatsapp" onClick={demo} aria-label="WhatsApp directo">
            <MessageCircle size={16} /> WhatsApp
          </button>
          <button type="button" onClick={demo}>
            <Mail size={16} /> Enviar email
          </button>
          <button type="button" onClick={demo}>
            <Phone size={16} /> Llamar
          </button>
          <button type="button" onClick={demo}>
            <Globe size={16} /> Sitio web / Dirección
          </button>
        </div>
        {notice && <DemoNotice onClose={() => setNotice(false)} />}
      </div>
    </article>,
  );
}

/** Buscador de profesionales matriculados de una provincia. */
export default function ProfessionalSearch({ province, name, localities }: { province: string; name: string; localities: Locality[] }) {
  const { L } = useT();
  const items = useMemo(() => professionals(province, name, localities), [province, name, localities]);
  const [draft, setDraft] = useState<Filters>(empty);
  const [applied, setApplied] = useState<Filters>(empty);
  const [suggest, setSuggest] = useState(false);
  const [active, setActive] = useState(0);
  const results = useRef<HTMLDivElement>(null);

  // Autocompletado: profesiones y especialidades que coinciden con lo escrito.
  const suggestions = useMemo(() => {
    const q = fold(draft.text);
    if (q.length < 2) return [];
    return professions.filter((p) => [p.label, p.singular, ...p.terms].some((t) => fold(t).split(/[\s/]+/).some((w) => w.startsWith(q)) || fold(t).startsWith(q)));
  }, [draft.text]);

  const matches = (e: DirectoryEntry, f: Filters) => {
    if (f.profession && e.category !== f.profession) return false;
    if (!f.profession && f.text) {
      const text = fold([e.name, e.description, ...e.keywords].join(" "));
      if (!fold(f.text).split(/\s+/).every((w) => text.includes(w))) return false;
    }
    if (f.locality && fold(e.locality) !== fold(f.locality)) return false;
    return true;
  };
  const count = items.filter((e) => matches(e, draft)).length;
  const found = useMemo(
    () =>
      items
        .filter((e) => matches(e, applied))
        .sort((a, b) => a.person!.last.localeCompare(b.person!.last, "es") || a.person!.first.localeCompare(b.person!.first, "es")),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, applied],
  );
  const what = (f: Filters, n: number) => (f.profession ? shortLabel(f.profession) : n === 1 ? "profesional" : "profesionales");
  const choose = (id: string) => {
    setDraft((d) => ({ ...d, profession: id, text: professions.find((p) => p.id === id)?.label ?? "" }));
    setSuggest(false);
  };

  return L(
    <div className="tg-module">
      <SearchForm
        title="Buscar profesionales"
        buttonText="Buscar profesionales"
        countText={"Ver " + count + " " + what(draft, count) + " en " + name}
        onSearch={() => {
          setApplied(draft);
          setSuggest(false);
          results.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
        onClear={() => {
          setDraft(empty);
          setApplied(empty);
        }}
      >
        <div className="tg-grid tg-grid-3">
          <fieldset className="tg-group">
            <legend>1. Escribí la profesión</legend>
            <div className="tg-field tg-autocomplete">
              <label className="tg-label" htmlFor={"pro-text-" + province}>
                Profesión o especialidad
              </label>
              <input
                id={"pro-text-" + province}
                role="combobox"
                aria-expanded={suggest && suggestions.length > 0}
                aria-controls={"pro-list-" + province}
                aria-autocomplete="list"
                autoComplete="off"
                value={draft.text}
                placeholder="Ej.: Agri…, Escri…, Cont…"
                maxLength={80}
                onChange={(e) => {
                  setDraft((d) => ({ ...d, text: e.target.value, profession: "" }));
                  setSuggest(true);
                  setActive(0);
                }}
                onFocus={() => setSuggest(true)}
                onBlur={() => setTimeout(() => setSuggest(false), 150)}
                onKeyDown={(e) => {
                  if (!suggestions.length) return;
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActive((active + 1) % suggestions.length);
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActive((active - 1 + suggestions.length) % suggestions.length);
                  } else if (e.key === "Enter" && suggest) {
                    e.preventDefault();
                    choose(suggestions[active].id);
                  }
                }}
              />
              {suggest && suggestions.length > 0 && (
                <ul id={"pro-list-" + province} role="listbox" className="tg-suggestions">
                  {suggestions.map((p, i) => (
                    <li
                      key={p.id}
                      role="option"
                      aria-selected={i === active}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        choose(p.id);
                      }}
                    >
                      {p.label}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </fieldset>
          <fieldset className="tg-group">
            <legend>2. O elegila de la lista (A–Z)</legend>
            <label className="tg-field">
              <span className="tg-label">Profesiones habilitadas</span>
              <select
                value={draft.profession}
                onChange={(e) => setDraft((d) => ({ ...d, profession: e.target.value, text: e.target.value ? professions.find((p) => p.id === e.target.value)!.label : "" }))}
              >
                <option value="">Todas las profesiones</option>
                {professions.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
          </fieldset>
          <fieldset className="tg-group">
            <legend>3. Ubicación local</legend>
            <label className="tg-field">
              <span className="tg-label">Localidad / municipio de atención</span>
              <select value={draft.locality} onChange={(e) => setDraft((d) => ({ ...d, locality: e.target.value }))}>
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
          </fieldset>
        </div>
      </SearchForm>
      <div className="tg-results-head" ref={results}>
        <h3>
          <Users size={20} /> {found.length} {what(applied, found.length)} en {name}
          <small> · ordenados por apellido</small>
        </h3>
        <a className="button-link" href="/publicar">
          Sumarme como profesional
        </a>
      </div>
      <p className="tg-demo-line">
        <DemoTag /> Los profesionales de esta sección son ejemplos para la demostración. Al registrarse, cada matrícula se valida con el colegio correspondiente.
      </p>
      <Results
        items={found}
        render={(e) => <ProfessionalCard key={e.id} entry={e} />}
        empty={
          <>
            <Users size={28} />
            <p>No hay profesionales para estos filtros.</p>
          </>
        }
      />
    </div>,
  );
}
