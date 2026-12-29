"use client";

import { useState, type ReactNode } from "react";
import { BookOpen, Calculator, ExternalLink, Landmark, MapPin, Scale, Search, Stamp } from "lucide-react";
import { translateTree, useLanguage } from "@/lib/i18n";

export const directoryProvinces = [
  "Buenos Aires",
  "Ciudad Autónoma de Buenos Aires",
  "Catamarca",
  "Chaco",
  "Chubut",
  "Córdoba",
  "Corrientes",
  "Entre Ríos",
  "Formosa",
  "Jujuy",
  "La Pampa",
  "La Rioja",
  "Mendoza",
  "Misiones",
  "Neuquén",
  "Río Negro",
  "Salta",
  "San Juan",
  "San Luis",
  "Santa Cruz",
  "Santa Fe",
  "Santiago del Estero",
  "Tierra del Fuego",
  "Tucumán",
];

const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s+/g, " ");

const isTrapiche = (province: string, locality: string) =>
  province === "San Luis" && ["el trapiche", "trapiche"].includes(normalize(locality));

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

/** Guía de profesionales, normativa e información local por provincia y localidad. */
function InvestorInfo({ province, locality }: { province: string; locality: string }) {
  return (
    <div className="investor-info">
      <h3>Información esencial para el inversor</h3>
      <p>
        Guía para {locality ? locality + ", " : ""}
        {province}. Las fichas técnicas y normativas están pendientes de relevamiento y validación por zona.
      </p>
      <div className="source-grid">
        {[
          ["Tipos de suelo", "INTA cartografía suelos aptitud agrícola"],
          ["Clima", "Servicio Meteorológico Nacional clima precipitaciones temperaturas"],
          ["Legislación básica", "normativa propiedad uso del suelo habilitaciones"],
          ["Carga tributaria", "rentas impuesto inmobiliario ingresos brutos tasas municipales"],
          ["Reglas de industria", "radicación industrial zonificación habilitación ambiental parques industriales"],
        ].map(([title, terms]) => (
          <article key={title} className="source-card">
            <span className="badge">Fuentes oficiales · consulta externa</span>
            <h3>{title}</h3>
            <p>Consultá información de la zona y confirmá su vigencia y aplicación al inmueble o actividad.</p>
            <a
              href={
                "https://www.google.com/search?q=" +
                encodeURIComponent("site:gob.ar " + terms + ' "' + province + '" ' + locality)
              }
              {...external}
            >
              Consultar {title.toLowerCase()} ↗
            </a>
          </article>
        ))}
      </div>
      <p className="fine-print">
        No se muestran tasas, aptitudes de suelo ni requisitos industriales sin validar. El análisis depende de la
        ubicación exacta y del proyecto.
      </p>
    </div>
  );
}

export default function LocalDirectory({
  initialProvince = "San Luis",
  initialLocality = "El Trapiche",
  hideHeading = false,
}: {
  initialProvince?: string;
  initialLocality?: string;
  hideHeading?: boolean;
} = {}) {
  const language = useLanguage();
  const [province, setProvince] = useState(initialProvince);
  const [locality, setLocality] = useState(initialLocality);
  const [tab, setTab] = useState("Profesionales");
  const [query, setQuery] = useState("");
  const [jurisdiction, setJurisdiction] = useState("Municipal");
  const trapiche = isTrapiche(province, locality);
  const where = [locality.trim(), province, "Argentina"].filter(Boolean).join(", ");
  const sanLuis = province === "San Luis";
  const professions: { name: string; term: string; icon: ReactNode; institution: string; url: string }[] = [
    {
      name: "Abogados",
      term: "abogado",
      icon: <Scale />,
      institution: "Colegio de Abogados y Procuradores de San Luis",
      url: "https://capsl.com.ar/padron-matriculados/",
    },
    {
      name: "Escribanos",
      term: "escribano",
      icon: <Stamp />,
      institution: "Colegio de Escribanos de San Luis",
      url: "https://cesl.org.ar/",
    },
    {
      name: "Contadores",
      term: "contador público",
      icon: <Calculator />,
      institution: "Consejo Profesional de Ciencias Económicas de San Luis",
      url: "https://cpcesanluis.org.ar/Matriculados/",
    },
  ];

  const searchLaw = () => {
    const site =
      jurisdiction === "Nacional"
        ? "site:argentina.gob.ar/normativa"
        : jurisdiction === "Municipal" && isTrapiche(province, locality)
          ? "site:concejodeliberanteeltrapiche.com.ar"
          : jurisdiction === "Provincial" && province === "San Luis"
            ? "site:boletinoficial.sanluis.gov.ar"
            : "site:gob.ar";
    const q = [
      site,
      jurisdiction === "Nacional" ? "Argentina" : province,
      jurisdiction === "Municipal" ? locality : "",
      jurisdiction === "Municipal" ? "ordenanza" : "ley",
      query,
    ]
      .filter(Boolean)
      .join(" ");
    window.open("https://www.google.com/search?q=" + encodeURIComponent(q), "_blank", "noopener,noreferrer");
  };

  return translateTree(
    <section id={hideHeading ? undefined : "profesionales"} className="section local-directory">
      {!hideHeading && (
        <div className="section-heading">
          <h2>Profesionales e información local</h2>
          <p>Profesionales y fuentes oficiales de cada zona.</p>
        </div>
      )}
      <div className="directory-location">
        <label>
          Provincia
          <select
            value={province}
            onChange={(e) => {
              setProvince(e.target.value);
              setLocality("");
            }}
          >
            {directoryProvinces.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <label>
          Localidad
          <input
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            list="localities"
            placeholder="Ej.: El Trapiche"
            maxLength={100}
          />
          <datalist id="localities">
            {sanLuis &&
              [
                "El Trapiche",
                "San Luis",
                "Villa Mercedes",
                "Merlo",
                "La Punta",
                "Potrero de los Funes",
                "Juana Koslay",
                "La Florida",
              ].map((l) => <option key={l} value={l} />)}
          </datalist>
        </label>
        <div className="directory-location-display">
          <MapPin size={18} />
          <span data-no-translate="true">{where}</span>
        </div>
      </div>
      <div className="toolbar">
        <div className="tabs">
          {["Profesionales", "Normativa", "Información local"].map((t) => (
            <button key={t} aria-pressed={tab === t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
        <span className="result-count">Guía inicial de Argentina</span>
      </div>
      {tab === "Profesionales" ? (
        <>
          <div className="source-grid">
            {professions.map((p) => (
              <article key={p.name} className="source-card">
                <div className="source-top">
                  <span className="source-icon">{p.icon}</span>
                  <span className="badge">{sanLuis ? "Fuente institucional" : "Búsqueda externa"}</span>
                </div>
                <h3>{p.name}</h3>
                {sanLuis ? (
                  <>
                    <p data-no-translate="true">{p.institution}</p>
                    <p className="directory-note">Consultá matrícula y disponibilidad en el colegio.</p>
                    <a className="directory-action" href={p.url} {...external}>
                      Consultar matrícula <ExternalLink size={14} />
                    </a>
                  </>
                ) : (
                  <p className="directory-note">Todavía no hay un padrón para esta provincia.</p>
                )}
                <div className="source-links">
                  <a href={"https://www.google.com/search?q=" + encodeURIComponent(p.term + " " + where)} {...external}>
                    Buscar en la zona <ExternalLink size={14} />
                  </a>
                  <a
                    href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(p.term + " " + where)}
                    {...external}
                  >
                    Buscar en mapas <MapPin size={14} />
                  </a>
                </div>
              </article>
            ))}
          </div>
          {trapiche && (
            <article className="directory-contact">
              <div>
                <span className="eyebrow">Contactos publicados</span>
                <h3 data-no-translate="true">Rocío Julieta Marticorena</h3>
                <p>
                  Abogados <span data-no-translate="true">· El Trapiche, San Luis</span>
                </p>
                <p className="directory-note">Dato del padrón del colegio. Confirmá matrícula con la institución.</p>
              </div>
              <div className="directory-contact-links">
                <a className="directory-action" href="mailto:rociojulietamarticorena@gmail.com">
                  Enviar email
                </a>
                <a href="https://capsl.com.ar/padron-matriculados/" {...external}>
                  Ver fuente <ExternalLink size={14} />
                </a>
              </div>
            </article>
          )}
          <p className="fine-print">Los resultados de mapas y búsquedas no están verificados por TERRAGLOBAL.</p>
        </>
      ) : tab === "Normativa" ? (
        <>
          <form
            className="directory-law-search"
            onSubmit={(e) => {
              e.preventDefault();
              searchLaw();
            }}
          >
            <label>
              Ley, número o tema
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                required
                maxLength={180}
                placeholder="Ej.: código urbanístico, loteo, escritura"
              />
            </label>
            <label>
              Jurisdicción
              <select value={jurisdiction} onChange={(e) => setJurisdiction(e.target.value)}>
                <option>Municipal</option>
                <option>Provincial</option>
                <option>Nacional</option>
              </select>
            </label>
            <button className="primary">
              <Search size={18} />
              Buscar normativa
            </button>
          </form>
          <p className="directory-note">Buscá por tema o número.</p>
          <div className="source-grid">
            {trapiche && (
              <article className="source-card">
                <BookOpen />
                <h3>Código urbanístico · Ordenanza 003/2020</h3>
                <p>Modificación del código urbanístico de El Trapiche.</p>
                <a
                  className="directory-action"
                  href="https://concejodeliberanteeltrapiche.com.ar/ord-003-2020-codigo-urbanistico/"
                  {...external}
                >
                  Ver documento <ExternalLink size={14} />
                </a>
              </article>
            )}
            {sanLuis && (
              <article className="source-card">
                <BookOpen />
                <h3>Boletín Oficial provincial</h3>
                <p data-no-translate="true">San Luis</p>
                <a className="directory-action" href="https://boletinoficial.sanluis.gov.ar/" {...external}>
                  Consulta en fuentes oficiales <ExternalLink size={14} />
                </a>
              </article>
            )}
            <article className="source-card">
              <BookOpen />
              <h3>Normativa nacional</h3>
              <p data-no-translate="true">Argentina · Infoleg</p>
              <a className="directory-action" href="https://www.argentina.gob.ar/normativa" {...external}>
                Consulta en fuentes oficiales <ExternalLink size={14} />
              </a>
            </article>
          </div>
          <p className="fine-print">Revisá la vigencia en la fuente oficial.</p>
        </>
      ) : (
        <>
          <InvestorInfo province={province} locality={locality} />
          <div className="source-grid">
            {trapiche ? (
              <>
                <article className="source-card">
                  <Landmark />
                  <h3>Concejo Deliberante</h3>
                  <p data-no-translate="true">El Trapiche · San Luis</p>
                  <a className="directory-action" href="https://concejodeliberanteeltrapiche.com.ar/" {...external}>
                    Información del municipio <ExternalLink size={14} />
                  </a>
                </article>
                <article className="source-card">
                  <BookOpen />
                  <h3>Ordenanzas municipales</h3>
                  <p data-no-translate="true">El Trapiche</p>
                  <a
                    className="directory-action"
                    href="https://concejodeliberanteeltrapiche.com.ar/category/ordenanzas/"
                    {...external}
                  >
                    Ver fuente <ExternalLink size={14} />
                  </a>
                </article>
              </>
            ) : (
              <article className="source-card">
                <Landmark />
                <h3>Información local</h3>
                <p>No hay una fuente municipal incorporada para esta localidad.</p>
                <a
                  className="directory-action"
                  href={"https://www.google.com/search?q=" + encodeURIComponent("municipalidad sitio oficial " + where)}
                  {...external}
                >
                  Buscar municipio <ExternalLink size={14} />
                </a>
              </article>
            )}
          </div>
        </>
      )}
      <p className="directory-footnote">Fuentes consultadas: 06/10/2026.</p>
    </section>,
    language,
  );
}
