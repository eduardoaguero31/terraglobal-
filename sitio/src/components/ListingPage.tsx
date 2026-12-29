"use client";

import { useState, type ReactNode } from "react";
import {
  Building2,
  ChartNoAxesCombined,
  CircleDollarSign,
  Earth,
  ExternalLink,
  Gavel,
  MapPin,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useSite, useT } from "@/lib/site";
import type { Property } from "@/lib/properties";
import PropertyList from "@/components/PropertyList";

type Section = "propiedades" | "subastas" | "industrias";

/** Portales externos que muestra la pestaña "Fuentes externas". */
const externalSources = [
  {
    name: "Banco Ciudad",
    country: "AR",
    region: "ARGENTINA",
    type: "Subasta",
    url: "https://subastas.bancociudad.com.ar/",
    description: "Portal de subastas online del Banco Ciudad.",
  },
  {
    name: "Bienes del Estado",
    country: "AR",
    region: "ARGENTINA",
    type: "Subasta",
    url: "https://www.argentina.gob.ar/bienesdelestado/ventas-bienes-inmuebles",
    description: "Publicaciones de inmuebles del Estado Nacional.",
  },
  {
    name: "Zonaprop",
    country: "AR",
    region: "ARGENTINA",
    type: "Venta",
    url: "https://www.zonaprop.com.ar/",
    description: "Propiedades e inmuebles en distintos mercados del país.",
  },
  {
    name: "Portal de Subastas BOE",
    country: "ES",
    region: "ESPAÑA",
    type: "Subasta",
    url: "https://subastas.boe.es/",
    description: "Subastas electrónicas del Boletín Oficial del Estado.",
  },
  {
    name: "idealista",
    country: "ES",
    region: "ESPAÑA",
    type: "Venta",
    url: "https://www.idealista.com/",
    description: "Casas, pisos y otras propiedades en España.",
  },
  {
    name: "Auction.com",
    country: "US",
    region: "ESTADOS UNIDOS",
    type: "Subasta",
    url: "https://www.auction.com/",
    description: "Mercado de subastas de propiedades en Estados Unidos.",
  },
  {
    name: "Realtor.com",
    country: "US",
    region: "ESTADOS UNIDOS",
    type: "Venta",
    url: "https://www.realtor.com/",
    description: "Publicaciones de viviendas en mercados estadounidenses.",
  },
];

const config: Record<Section, { title: string; text: string; operation: string; kinds: string[] }> = {
  propiedades: {
    title: "Propiedades",
    text: "Casas, departamentos, terrenos y locales en venta o alquiler.",
    operation: "Venta",
    kinds: ["Todos", "Departamento", "Casa", "Terreno", "Comercial"],
  },
  subastas: {
    title: "Subastas",
    text: "Subastas privadas y particulares, siempre con el nombre de quien las publica.",
    operation: "Subasta",
    kinds: ["Todos", "Departamento", "Casa", "Terreno", "Comercial"],
  },
  industrias: {
    title: "Industrias",
    text: "Naves, galpones, plantas y parques industriales.",
    operation: "Venta",
    kinds: ["Industrial"],
  },
};

type WebResult = { url: string; title: string; description: string };

/** Páginas /propiedades, /subastas e /industrias: buscador global, publicaciones y fuentes externas. */
export default function ListingPage({ initial, section = "propiedades" }: { initial: Property[]; section?: Section }) {
  const cfg = config[section];
  const { openModal } = useSite();
  const { L } = useT();
  const [country, setCountry] = useState("AR");
  const [place, setPlace] = useState("");
  const operation = cfg.operation;
  const [kind, setKind] = useState(cfg.kinds[0]);
  const [tab, setTab] = useState("Publicaciones TERRAGLOBAL");
  const [searched, setSearched] = useState(false);
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<WebResult[]>([]);
  const [message, setMessage] = useState("");
  const sources = externalSources.filter((s) => (country === "GLOBAL" || s.country === country) && s.type === operation);

  async function search() {
    setSearched(true);
    setSearching(true);
    setMessage("");
    setResults([]);
    setTab("Fuentes externas");
    try {
      const res = await fetch("/api/search?" + new URLSearchParams({ country, place, operation, kind }));
      const data = await res.json();
      setResults(data.results || []);
      setMessage(data.message || "");
    } catch {
      setMessage("No se pudo completar la búsqueda. Podés consultar las fuentes directamente.");
    } finally {
      setSearching(false);
      document.getElementById("resultados")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  const investments: { name: string; icon: ReactNode; text: string }[] = [
    { name: "Renta Única", icon: <CircleDollarSign />, text: "Proyectos con retorno al finalizar la inversión." },
    { name: "Renta Mensual", icon: <ChartNoAxesCombined />, text: "Propiedades orientadas a ingresos por alquiler." },
    { name: "Bienes Raíces", icon: <Building2 />, text: "Propiedades en venta y subastas." },
  ];

  return L(
    <main id={section} className="page-main">
      <div className="page-head">
        <h1>{cfg.title}</h1>
        <p>{cfg.text}</p>
      </div>
      <section className="search-wrap page-search" aria-label="Buscador de propiedades">
        <div className="search-top">
          <span>
            <Earth size={19} /> Buscador global
          </span>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            search();
          }}
        >
          <div className="search-fields">
            <label>
              País
              <select
                value={country}
                onChange={(e) => {
                  setCountry(e.target.value);
                  setResults([]);
                  setMessage("");
                }}
              >
                <option value="AR">Argentina</option>
                <option value="ES">España</option>
                <option value="US">Estados Unidos</option>
                <option value="GLOBAL">Todo el mundo</option>
              </select>
            </label>
            <label className="location-label">
              Ciudad, provincia o estado
              <div>
                <MapPin size={18} />
                <input
                  value={place}
                  onChange={(e) => setPlace(e.target.value)}
                  placeholder="¿Dónde querés invertir?"
                  maxLength={100}
                />
              </div>
            </label>
            {cfg.kinds.length > 1 && (
              <label>
                Tipo de propiedad
                <select value={kind} onChange={(e) => setKind(e.target.value)}>
                  {cfg.kinds.map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </label>
            )}
            <button className="primary" disabled={searching}>
              <Search size={19} />
              {searching ? "Buscando…" : "Buscar"}
            </button>
          </div>
        </form>
        <div className="search-foot">
          <span />
          <button onClick={() => openModal("searchinfo")}>
            <SlidersHorizontal size={15} /> Cómo funciona
          </button>
        </div>
      </section>
      <section id="resultados" className="section opportunities">
        <div className="toolbar">
          <div className="tabs">
            {["Publicaciones TERRAGLOBAL", "Fuentes externas"].map((t) => (
              <button key={t} aria-pressed={tab === t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
                {t}
              </button>
            ))}
          </div>
          {tab === "Fuentes externas" && <span className="result-count">{sources.length + " fuentes"}</span>}
        </div>
        {tab === "Publicaciones TERRAGLOBAL" ? (
          <PropertyList section={section} initial={initial} />
        ) : (
          <>
            <div className="info-bar">
              <Earth size={19} />
              <span>{message || "Confirmá disponibilidad y condiciones en cada portal."}</span>
            </div>
            {results.length > 0 && (
              <div className="live-results">
                {results.map((r) => (
                  <article key={r.url}>
                    <small>RESULTADO WEB · DISPONIBILIDAD A CONFIRMAR</small>
                    <h3>
                      <a href={r.url} target="_blank" rel="noopener noreferrer">
                        {r.title}
                      </a>
                    </h3>
                    <p>{r.description}</p>
                    <a href={r.url} target="_blank" rel="noopener noreferrer">
                      Ver publicación <ExternalLink size={14} />
                    </a>
                  </article>
                ))}
              </div>
            )}
            <div className="source-grid">
              {sources.map((s) => (
                <article key={s.name} className="source-card">
                  <div className="source-top">
                    <span className="source-icon">{s.type === "Subasta" ? <Gavel /> : <Building2 />}</span>
                    <span className={"badge " + (s.type === "Subasta" ? "auction" : "")}>{s.type}</span>
                  </div>
                  <small>{s.region}</small>
                  <h3>{s.name}</h3>
                  <p>{s.description}</p>
                  <div className="source-links">
                    <a href={s.url} target="_blank" rel="noopener noreferrer">
                      Visitar portal <ExternalLink size={15} />
                    </a>
                    {searched && place && (
                      <a
                        className="text-link"
                        href={
                          "https://www.google.com/search?q=" +
                          encodeURIComponent(
                            "site:" +
                              new URL(s.url).hostname +
                              " " +
                              place +
                              " " +
                              (kind === "Todos" ? "inmuebles" : kind) +
                              " " +
                              s.type,
                          )
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Buscar ubicación en la web
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
        {section === "subastas" && (
          <div className="province-note">
            <h3>¿Organizás subastas?</h3>
            <p>Difundilas en TERRAGLOBAL con enlace a tu plataforma.</p>
            <a
              href="/publicar"
              onClick={() => {
                try {
                  sessionStorage.setItem("terraglobal-commercial-choice", JSON.stringify({ plan: "organizador-subastas" }));
                } catch {}
              }}
            >
              Solicitar un espacio ↗
            </a>
          </div>
        )}
      </section>
      {section === "propiedades" && (
        <section id="servicios" className="investment section">
          <div className="section-heading centered">
            <h2>Tipos de inversión</h2>
          </div>
          <div className="investment-grid">
            {investments.map((item, i) => (
              <button key={item.name} className="investment-card" onClick={() => openModal(item.name)}>
                <span className="number">0{i + 1}</span>
                {item.icon}
                <h3>{item.name}</h3>
                <p>{item.text}</p>
                <span className="explore">Ver más</span>
              </button>
            ))}
          </div>
          <p className="fine-print">TERRAGLOBAL no garantiza rentabilidad.</p>
        </section>
      )}
    </main>,
  );
}
