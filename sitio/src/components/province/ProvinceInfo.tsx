"use client";

import { useState, type ReactNode } from "react";
import { BookOpen, ExternalLink, Info, Thermometer } from "lucide-react";
import { useT } from "@/lib/site";
import type { NamedItem, ProvinceProfile, TextBlock } from "@/lib/province-data";
import Weather from "@/components/province/Weather";

const num = (n: number, decimals = 0) =>
  new Intl.NumberFormat("es-AR", { maximumFractionDigits: decimals, minimumFractionDigits: decimals }).format(n);

const tabs = ["General", "Historia", "Geografía", "Economía", "Infraestructura"] as const;

/**
 * Bloque "Conocé <provincia>" (mode="info") o "Clima en <provincia>" (mode="clima").
 * Los datos se muestran solo en español; cada dato cita su fuente numerada.
 */
export default function ProvinceInfo({
  slug,
  name,
  profile,
  verifiedAt,
  mode = "info",
}: {
  slug: string;
  name: string;
  profile: ProvinceProfile | null;
  verifiedAt?: string;
  mode?: "info" | "clima";
}) {
  const isClimate = mode === "clima";
  const { L, language } = useT();
  const [tab, setTab] = useState<string>(isClimate ? "Clima" : "General");

  if (!profile)
    return L(
      <section id={isClimate ? "clima" : "informacion"} className="province-opportunities">
        <div className="province-block-head">
          {isClimate ? <Thermometer /> : <BookOpen />}
          <div>
            <h2>{isClimate ? "Clima en " + name : "Conocé " + name}</h2>
            <p>Información provincial verificada con fuentes oficiales.</p>
          </div>
        </div>
        <p className="province-empty">La información de esta provincia está en preparación.</p>
      </section>,
    );

  const p = profile;
  const sourceIds = p.sources.map((s) => s.id);
  const Ref = ({ ids }: { ids: string[] }) => (
    <sup className="source-ref">
      {ids.map((id) => {
        const n = sourceIds.indexOf(id) + 1;
        return (
          <a
            key={id}
            href={`#fuente-${slug}-${n}`}
            aria-label={"Fuente " + n}
            onClick={() => document.getElementById(`fuentes-${slug}`)?.setAttribute("open", "")}
          >
            [{n}]
          </a>
        );
      })}
    </sup>
  );
  const density = p.population.value / p.area.km2;
  const capitalLocality = p.localities.items.find((l) => {
    const a = l.name.toLowerCase();
    const b = p.capital.name.toLowerCase();
    return a.includes(b) || b.includes(a);
  });
  const weatherLocality = capitalLocality ?? p.localities.items[0];
  const Blocks = ({ items }: { items: TextBlock[] }) => (
    <div className="province-text">
      {items.map((item) => (
        <article key={item.title}>
          <h3>{item.title}</h3>
          <p>
            {item.text}
            <Ref ids={item.sources} />
          </p>
        </article>
      ))}
    </div>
  );
  const unavailable = <p className="province-empty">Información no disponible.</p>;
  const infra = p.infrastructure;
  const infraGroups: [string, NamedItem[]][] = [
    ["Rutas", infra.routes ? [infra.routes] : []],
    ["Aeropuertos", infra.airports],
    ["Puertos", infra.ports],
    ["Ferrocarril", infra.railways],
    ["Puentes", infra.bridges],
    ["Pasos fronterizos", infra.borderCrossings],
  ];
  const climateRows: [string, (s: ProvinceProfile["climate"]["stations"][number]) => ReactNode][] = [
    ["Temperatura media anual", (s) => `${num(s.meanAnnual, 1)} °C`],
    ["Media de verano (dic-feb)", (s) => `${num(s.summerMean, 1)} °C`],
    ["Media de invierno (jun-ago)", (s) => `${num(s.winterMean, 1)} °C`],
    ["Máxima media de enero", (s) => `${num(s.januaryMax, 1)} °C`],
    ["Mínima media de julio", (s) => `${num(s.julyMin, 1)} °C`],
    ["Precipitación anual", (s) => `${num(s.precipitationAnnual)} mm`],
    ["Lluvia de octubre a marzo", (s) => `${num(s.precipitationWarm)} mm`],
    ["Lluvia de abril a septiembre", (s) => `${num(s.precipitationCold)} mm`],
    ["Mes más lluvioso", (s) => s.rainiestMonth],
    ["Mes más seco", (s) => s.driestMonth],
  ];

  return L(
    <section id={isClimate ? "clima" : "informacion"} className="province-opportunities province-info">
      <div className="province-block-head">
        {isClimate ? <Thermometer /> : <BookOpen />}
        <div>
          {isClimate ? <h2>Clima en {name}</h2> : <h2>Conocé {name}</h2>}
          {isClimate ? (
            <p>Tiempo actual y pronóstico en la capital, y los promedios históricos oficiales.</p>
          ) : (
            <p>Información provincial con fuentes oficiales. Cada dato indica su fuente entre corchetes.</p>
          )}
        </div>
      </div>
      {isClimate && weatherLocality && (
        <Weather
          place={capitalLocality ? weatherLocality.name : name}
          lat={weatherLocality.lat}
          lng={weatherLocality.lng}
        />
      )}
      {language !== "es" && (
        <p className="info-bar">
          <Info size={18} /> <span>Esta información está disponible solo en español.</span>
        </p>
      )}
      {!isClimate && (
        <div className="tabs" role="tablist" aria-label={"Información de " + name}>
          {tabs.map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              aria-controls={`panel-${slug}-${t}`}
              className={tab === t ? "active" : ""}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>
      )}
      <div data-no-translate="true">
        <div role="tabpanel" id={`panel-${slug}-General`} hidden={tab !== "General"}>
          <dl className="province-facts">
            <div>
              <dt>Nombre oficial</dt>
              <dd>{p.officialName}</dd>
            </div>
            <div>
              <dt>Capital</dt>
              <dd>
                {p.capital.name}
                <Ref ids={p.capital.sources} />
              </dd>
            </div>
            {p.alternateCapital && (
              <div>
                <dt>Capital alterna</dt>
                <dd>
                  {p.alternateCapital.name}
                  <Ref ids={p.alternateCapital.sources} />
                  <small>{p.alternateCapital.detail}</small>
                </dd>
              </div>
            )}
            <div>
              <dt>Región</dt>
              <dd>
                {p.region.name}
                <Ref ids={p.region.sources} />
              </dd>
            </div>
            <div>
              <dt>Superficie</dt>
              <dd>
                {num(p.area.km2, 1)} km²
                <Ref ids={p.area.sources} />
                {p.area.note && <small>{p.area.note}</small>}
              </dd>
            </div>
            <div>
              <dt>Población</dt>
              <dd>
                {num(p.population.value)} hab.
                <Ref ids={p.population.sources} />
                <small>Censo {p.population.year}, resultados definitivos.</small>
              </dd>
            </div>
            <div>
              <dt>Densidad</dt>
              <dd>
                {num(density, 1)} hab/km²
                <small>Calculada con la superficie del IGN y la población del Censo {p.population.year}.</small>
              </dd>
            </div>
            {p.departments && (
              <div>
                <dt>Departamentos</dt>
                <dd>
                  {p.departments.value}
                  <Ref ids={p.departments.sources} />
                </dd>
              </div>
            )}
          </dl>
          <div className="province-text">
            <article>
              <h3>Límites</h3>
              <p>
                {p.limits.text}
                <Ref ids={p.limits.sources} />
              </p>
            </article>
            {p.provincialization && (
              <article>
                <h3>Formación provincial</h3>
                <p>
                  {p.provincialization.text}
                  <Ref ids={p.provincialization.sources} />
                </p>
              </article>
            )}
            {p.institutional.length > 0 && (
              <article>
                <h3>Datos institucionales</h3>
                <ul>
                  {p.institutional.map((item) => (
                    <li key={item.name}>
                      <strong>{item.name}:</strong> {item.detail}
                      <Ref ids={item.sources} />
                    </li>
                  ))}
                </ul>
              </article>
            )}
            <article>
              <h3>Principales localidades</h3>
              <p className="province-chips">
                {p.localities.items.map((l) => (
                  <span key={l.georefId}>{l.name}</span>
                ))}
                <Ref ids={p.localities.sources} />
              </p>
            </article>
          </div>
        </div>
        <div role="tabpanel" id={`panel-${slug}-Historia`} hidden={tab !== "Historia"}>
          <Blocks items={p.history} />
        </div>
        <div role="tabpanel" id={`panel-${slug}-Geografía`} hidden={tab !== "Geografía"}>
          {p.geography.blocks.length ? <Blocks items={p.geography.blocks} /> : unavailable}
          <article className="province-text">
            <h3>Altitud</h3>
            {p.geography.altitude.length ? (
              <ul>
                {p.geography.altitude.map((a) => (
                  <li key={a.place}>
                    <strong>{a.place}:</strong> {a.meters !== undefined && `${num(a.meters)} m s. n. m.`} {a.detail}
                    <Ref ids={a.sources} />
                  </li>
                ))}
              </ul>
            ) : (
              unavailable
            )}
            <p className="fine-print">
              La altitud varía dentro de la provincia; se muestran valores de lugares específicos.
            </p>
          </article>
        </div>
        <div id={`panel-${slug}-Clima`} hidden={tab !== "Clima"}>
          {isClimate && <h3 className="climate-subtitle">Promedios históricos</h3>}
          <div className="province-text">
            <article>
              <h3>{p.climate.summary.title}</h3>
              <p>
                {p.climate.summary.text}
                <Ref ids={p.climate.summary.sources} />
              </p>
            </article>
          </div>
          {p.climate.stations.length ? (
            <div className="climate-table-wrap">
              <table className="climate-table">
                <caption>
                  Valores climatológicos medios {p.climate.stations[0].period} (datos históricos, no corresponden al
                  tiempo actual)
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Estación</th>
                    {p.climate.stations.map((s) => (
                      <th key={s.omm} scope="col">
                        {s.name}
                        <Ref ids={s.sources} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {climateRows.map(([label, value]) => (
                    <tr key={label}>
                      <th scope="row">{label}</th>
                      {p.climate.stations.map((s) => (
                        <td key={s.omm}>{value(s)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            unavailable
          )}
          {p.climate.notes.length > 0 && <Blocks items={p.climate.notes} />}
          <p className="fine-print">
            La temperatura media se calcula como promedio de las medias mensuales de máximas y mínimas.
          </p>
        </div>
        <div role="tabpanel" id={`panel-${slug}-Economía`} hidden={tab !== "Economía"}>
          {p.economy.length ? <Blocks items={p.economy} /> : unavailable}
          <p className="fine-print">
            Información general con el año de cada dato. No constituye asesoramiento de inversión.
          </p>
        </div>
        <div role="tabpanel" id={`panel-${slug}-Infraestructura`} hidden={tab !== "Infraestructura"}>
          <div className="province-text infra-grid">
            {infraGroups
              .filter(([, items]) => items.length)
              .map(([label, items]) => (
                <article key={label}>
                  <h3>{label}</h3>
                  <ul>
                    {items.map((item) => (
                      <li key={item.name}>
                        <strong>{item.name}</strong>
                        {item.detail && <> — {item.detail}</>}
                        <Ref ids={item.sources} />
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
          </div>
        </div>
        <details className="province-sources" id={`fuentes-${slug}`}>
          <summary>
            Fuentes ({p.sources.length}){verifiedAt && <> · verificadas el {verifiedAt.split("-").reverse().join("/")}</>}
          </summary>
          <ol>
            {p.sources.map((s, i) => (
              <li key={s.id} id={`fuente-${slug}-${i + 1}`}>
                {s.publisher}.{" "}
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.title} <ExternalLink size={12} />
                </a>
                {s.year && <> ({s.year})</>}. Consultado el {s.accessed.split("-").reverse().join("/")}.
                {s.note && <> {s.note}</>}
              </li>
            ))}
          </ol>
        </details>
      </div>
    </section>,
  );
}
