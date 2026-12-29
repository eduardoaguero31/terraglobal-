"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, Building, Building2, Factory, Gavel, Plane, Tractor, Users } from "lucide-react";
import { useT } from "@/lib/site";
import { provinceImage, type Province } from "@/lib/provinces";
import type { Property } from "@/lib/properties";
import type { ProvinceData } from "@/lib/province-data";
import type { GalleryPhoto, Locality } from "@/lib/directory-data";
import Gallery from "@/components/province/Gallery";
import ProvinceInfo from "@/components/province/ProvinceInfo";
import ProvinceMap from "@/components/province/ProvinceMap";
import PropertySearch from "@/components/search/PropertySearch";
import AuctionSearch from "@/components/search/AuctionSearch";
import DirectorySearch from "@/components/search/DirectorySearch";
import ProfessionalSearch from "@/components/search/ProfessionalSearch";
import DevelopmentSearch from "@/components/search/DevelopmentSearch";

/** Búsqueda en Google restringida a un sitio, para "buscar en portales". */
function siteSearch(site: string, terms: string, province: string) {
  return "https://www.google.com/search?q=" + encodeURIComponent("site:" + site + " " + terms + ' "' + province + '" Argentina');
}

/** Recuerda qué plan comercial eligió el visitante antes de ir a /publicar. */
function rememberCommercialChoice(plan: string, location: string) {
  try {
    sessionStorage.setItem("terraglobal-commercial-choice", JSON.stringify({ plan, location }));
  } catch {}
}

const sections = [
  ["propiedades", "Propiedades"],
  ["desarrollos", "Desarrollos Inmobiliarios"],
  ["subastas", "Subastas"],
  ["industrias", "Industrias"],
  ["servicios", "Servicios"],
  ["turismo", "Turismo"],
  ["mapa", "Mapa 3D"],
  ["clima", "Clima"],
  ["profesionales", "Profesionales"],
  ["informacion", "Información"],
] as const;
const sectionIds: string[] = sections.map(([id]) => id);

export default function ProvincePage({
  province,
  initial,
  data,
}: {
  province: Province;
  initial: Property[];
  data: ProvinceData;
}) {
  const { L } = useT();
  const auctions = initial.filter((p) => p.operation === "subasta");
  const listings = initial.filter((p) => p.operation !== "subasta");
  const localities = useMemo<Locality[]>(() => data.profile?.localities.items ?? [], [data]);
  const media = useMemo<GalleryPhoto[]>(() => (data.media ?? []) as GalleryPhoto[], [data]);
  const [current, setCurrent] = useState<string>("propiedades");

  useEffect(() => {
    const fromHash = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      setCurrent(sectionIds.includes(hash) ? hash : "propiedades");
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const name = province.name;

  return L(
    <main className="province-detail">
      <div className="province-breadcrumb">
        <a href="/#provincias">
          <ArrowLeft size={16} /> Todas las provincias
        </a>
        <span>Argentina / {name}</span>
      </div>
      <section className="province-hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={provinceImage(province)}
          alt={province.asset ? province.asset.place + " · " + name : "Ilustración de " + name}
        />
        <div>
          <h1>{name}</h1>
        </div>
      </section>
      <nav className="province-nav" aria-label={"Secciones de " + name}>
        {sections.map(([id, label]) => (
          <a
            key={id}
            href={"#" + id}
            aria-current={current === id ? "true" : undefined}
            onClick={(e) => {
              e.preventDefault();
              setCurrent(id);
              history.replaceState(null, "", id === "propiedades" ? window.location.pathname : "#" + id);
              const top = document.getElementById("seccion-provincia")?.getBoundingClientRect().top ?? 0;
              if (top < 150) window.scrollTo({ top: window.scrollY + top - 160 });
            }}
          >
            {label}
          </a>
        ))}
      </nav>
      <div className="province-panel" id="seccion-provincia">
        {current === "propiedades" && (
          <>
            <section id="propiedades" className="province-opportunities province-listings">
              <div className="province-block-head">
                <Building2 />
                <div>
                  <h2>Propiedades en {name}</h2>
                  <p>Publicaciones aprobadas en TERRAGLOBAL.</p>
                </div>
              </div>
              <PropertySearch province={province.slug} name={name} localities={localities} initial={listings} />
              <a
                className="province-more"
                href={siteSearch("zonaprop.com.ar", "propiedades venta", name)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Buscar más propiedades de {name} en portales <ArrowUpRight size={16} />
              </a>
            </section>
            <Gallery name={name} media={data.media} />
          </>
        )}
        {current === "desarrollos" && (
          <section id="desarrollos" className="province-opportunities">
            <div className="province-block-head">
              <Building />
              <div>
                <h2>Desarrollos inmobiliarios en {name}</h2>
                <p>Edificios, barrios, loteos y condominios en pozo, en construcción o con posesión inmediata.</p>
              </div>
            </div>
            <DevelopmentSearch province={province.slug} name={name} localities={localities} />
          </section>
        )}
        {current === "subastas" && (
          <section id="subastas" className="province-opportunities">
            <div className="province-block-head">
              <Gavel />
              <div>
                <h2>Subastas en {name}</h2>
                <p>TERRAGLOBAL difunde subastas de terceros y enlaza a la plataforma del martillero u organizador.</p>
              </div>
            </div>
            <AuctionSearch province={province.slug} name={name} localities={localities} initial={auctions} />
            <div className="province-actions">
              <a
                href={siteSearch("subastas.bancociudad.com.ar", "subastas inmuebles", name)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Buscar subastas en portales <ArrowUpRight size={16} />
              </a>
              <a href="/publicar" onClick={() => rememberCommercialChoice("organizador-subastas", name)}>
                ¿Organizás subastas seguido? Conocé los planes <ArrowUpRight size={16} />
              </a>
            </div>
          </section>
        )}
        {current === "industrias" && (
          <section id="industrias" className="province-opportunities">
            <div className="province-block-head">
              <Factory />
              <div>
                <h2>Directorio industrial de {name}</h2>
                <p>Empresas, plantas y parques industriales de la provincia.</p>
              </div>
            </div>
            <DirectorySearch kind="industrias" province={province.slug} name={name} localities={localities} />
            <div className="province-actions">
              <a
                href={siteSearch("zonaprop.com.ar", "inmuebles industriales naves galpones", name)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Buscar naves y galpones <ArrowUpRight size={16} />
              </a>
              <a href="/publicar" onClick={() => rememberCommercialChoice("individual", name)}>
                Publicar una nave o un galpón <ArrowUpRight size={16} />
              </a>
            </div>
          </section>
        )}
        {current === "servicios" && (
          <section id="servicios" className="province-opportunities">
            <div className="province-block-head">
              <Tractor />
              <div>
                <h2>Servicios en {name}</h2>
                <p>Mantenimiento, climatización, servicios rurales, fletes, limpieza y seguridad.</p>
              </div>
            </div>
            <DirectorySearch kind="servicios" province={province.slug} name={name} localities={localities} />
          </section>
        )}
        {current === "turismo" && (
          <section id="turismo" className="province-opportunities">
            <div className="province-block-head">
              <Plane />
              <div>
                <h2>Turismo y experiencias en {name}</h2>
                <p>Alojamiento, gastronomía, excursiones, cultura y bienestar.</p>
              </div>
            </div>
            <DirectorySearch kind="turismo" province={province.slug} name={name} localities={localities} media={media} />
            <div className="province-actions">
              <a href="/publicar" onClick={() => rememberCommercialChoice("banner-provincia", name)}>
                ¿Tenés una empresa de turismo? Mostrala en TERRAGLOBAL <ArrowUpRight size={16} />
              </a>
            </div>
          </section>
        )}
        {current === "profesionales" && (
          <section id="profesionales" className="province-opportunities">
            <div className="province-block-head">
              <Users />
              <div>
                <h2>Profesionales en {name}</h2>
                <p>Profesionales matriculados que atienden en {name}.</p>
              </div>
            </div>
            <ProfessionalSearch province={province.slug} name={name} localities={localities} />
          </section>
        )}
        {current === "clima" && (
          <ProvinceInfo slug={province.slug} name={name} profile={data.profile} verifiedAt={data.verifiedAt} mode="clima" />
        )}
        {current === "informacion" && (
          <ProvinceInfo slug={province.slug} name={name} profile={data.profile} verifiedAt={data.verifiedAt} />
        )}
        {current === "mapa" && (
          <ProvinceMap
            slug={province.slug}
            name={name}
            localities={data.profile?.localities.items ?? []}
            properties={initial}
          />
        )}
      </div>
      {province.asset && (
        <details className="province-credit">
          <summary>Crédito de la fotografía</summary>
          <p>
            {province.asset.place} · {province.asset.author} ·{" "}
            <a href={province.asset.source} target="_blank" rel="noopener noreferrer">
              Wikimedia Commons
            </a>{" "}
            ·{" "}
            <a href={province.asset.licenseUrl || province.asset.source} target="_blank" rel="noopener noreferrer">
              {province.asset.license}
            </a>
            . Imagen ajustada al encuadre de portada.
          </p>
        </details>
      )}
    </main>,
  );
}
