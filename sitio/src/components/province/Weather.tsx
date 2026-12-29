"use client";

import { useEffect, useState, type ComponentType } from "react";
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Droplets,
  Sun,
  Wind,
  type LucideProps,
} from "lucide-react";
import { useT } from "@/lib/site";

const TIME_ZONE = "America/Argentina/Buenos_Aires";

type Icon = ComponentType<LucideProps>;

// Códigos de símbolo de MET Norway → texto e ícono.
const conditions: [RegExp, string, Icon][] = [
  [/thunder/, "Tormenta", CloudLightning],
  [/snow/, "Nieve", CloudSnow],
  [/sleet/, "Aguanieve", CloudSnow],
  [/heavyrain/, "Lluvia fuerte", CloudRain],
  [/lightrain/, "Lluvia débil", CloudDrizzle],
  [/rain/, "Lluvia", CloudRain],
  [/fog/, "Niebla", CloudFog],
  [/partlycloudy/, "Parcialmente nublado", CloudSun],
  [/fair/, "Mayormente despejado", CloudSun],
  [/clearsky/, "Despejado", Sun],
  [/cloudy/, "Nublado", Cloud],
];

function condition(symbol?: string): [string, Icon] {
  const found = conditions.find(([re]) => symbol && re.test(symbol));
  return found ? [found[1], found[2]] : ["Nublado", Cloud];
}

const dayKey = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: TIME_ZONE });
const hourOf = (iso: string) =>
  Number(new Date(iso).toLocaleString("en-US", { timeZone: TIME_ZONE, hour: "numeric", hour12: false }));

type Step = {
  time: string;
  data: {
    instant: { details: { air_temperature: number; wind_speed: number; relative_humidity: number } };
    next_1_hours?: { summary: { symbol_code: string } };
    next_6_hours?: { summary: { symbol_code: string } };
  };
};

/** Tiempo actual y próximos 3 días (MET Norway, con caché en localStorage). */
export default function Weather({ place, lat, lng }: { place: string; lat: number; lng: number }) {
  const { L, language } = useT();
  const [series, setSeries] = useState<Step[] | null>(null);
  const [failed, setFailed] = useState(false);
  const la = lat.toFixed(4);
  const lo = lng.toFixed(4);

  useEffect(() => {
    const key = `tg-clima-${la},${lo}`;
    try {
      const cached = JSON.parse(localStorage.getItem(key) || "null");
      if (cached && cached.expires > Date.now()) {
        setSeries(cached.series);
        return;
      }
    } catch {}
    let alive = true;
    fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${la}&lon=${lo}`)
      .then(async (res) => {
        if (!res.ok) throw Error(String(res.status));
        const steps: Step[] = (await res.json()).properties.timeseries;
        const expires = Date.parse(res.headers.get("Expires") || "") || Date.now() + 18e5;
        try {
          localStorage.setItem(key, JSON.stringify({ expires, series: steps.slice(0, 90) }));
        } catch {}
        if (alive) setSeries(steps);
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [la, lo]);

  const locale = language === "en" ? "en-US" : language === "pt" ? "pt-BR" : "es-AR";
  const now = series?.find((s) => Date.parse(s.time) >= Date.now() - 36e5) ?? series?.[0];

  const days = (() => {
    if (!series) return [];
    const today = dayKey(new Date().toISOString());
    const byDay = new Map<string, Step[]>();
    for (const s of series) {
      const k = dayKey(s.time);
      if (k !== today) byDay.set(k, [...(byDay.get(k) ?? []), s]);
    }
    return [...byDay.entries()].slice(0, 3).map(([k, steps]) => {
      const temps = steps.map((s) => s.data.instant.details.air_temperature);
      const noon = steps.reduce((a, b) => (Math.abs(hourOf(b.time) - 12) < Math.abs(hourOf(a.time) - 12) ? b : a));
      const symbol = noon.data.next_6_hours?.summary.symbol_code ?? noon.data.next_1_hours?.summary.symbol_code;
      return {
        k,
        name: new Date(k + "T12:00:00").toLocaleDateString(locale, { weekday: "long" }),
        max: Math.round(Math.max(...temps)),
        min: Math.round(Math.min(...temps)),
        cond: condition(symbol),
      };
    });
  })();

  const [nowText, NowIcon] = condition(
    now?.data.next_1_hours?.summary.symbol_code ?? now?.data.next_6_hours?.summary.symbol_code,
  );

  return L(
    <div className="weather-now">
      {series ? (
        now && (
          <>
            <div className="weather-current">
              <NowIcon className="weather-icon" />
              <div>
                <small>
                  Tiempo actual en <span data-no-translate="true">{place}</span>
                </small>
                <strong>{Math.round(now.data.instant.details.air_temperature)} °C</strong>
                <span>{nowText}</span>
              </div>
              <ul>
                <li>
                  <Wind size={16} /> Viento <b>{Math.round(3.6 * now.data.instant.details.wind_speed)} km/h</b>
                </li>
                <li>
                  <Droplets size={16} /> Humedad <b>{Math.round(now.data.instant.details.relative_humidity)} %</b>
                </li>
              </ul>
            </div>
            {days.length > 0 && (
              <div className="weather-days" aria-label="Próximos días">
                {days.map(({ k, name, max, min, cond: [text, DayIcon] }) => (
                  <div key={k}>
                    <span className="weather-day" data-no-translate="true">
                      {name}
                    </span>
                    <DayIcon size={26} />
                    <span>{text}</span>
                    <b>
                      {max}° <small>/ {min}°</small>
                    </b>
                  </div>
                ))}
              </div>
            )}
          </>
        )
      ) : (
        <p className="province-empty">
          {failed ? "No se pudo cargar el pronóstico en este momento." : "Cargando el pronóstico…"}
        </p>
      )}
      <p className="fine-print">
        Pronóstico:{" "}
        <a href="https://www.met.no/en" target="_blank" rel="noopener noreferrer">
          MET Norway
        </a>{" "}
        ·{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
          CC BY 4.0
        </a>
        .
      </p>
    </div>,
  );
}
