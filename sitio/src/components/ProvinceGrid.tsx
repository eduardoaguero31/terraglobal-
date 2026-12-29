"use client";

import { useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { provinceImage, provinces, slugify } from "@/lib/provinces";
import { useT } from "@/lib/site";

/** Grilla de provincias con buscador. La usan la portada y /provincias. */
export default function ProvinceGrid({
  title = "Provincias",
  asPageTitle = false,
  hideIntro = false,
}: {
  title?: string;
  asPageTitle?: boolean;
  hideIntro?: boolean;
}) {
  const { L } = useT();
  const [query, setQuery] = useState("");
  const visible = provinces.filter((p) => slugify(p.name).includes(slugify(query)));
  const Heading = asPageTitle ? "h1" : "h2";

  return L(
    <section id="provincias" className="province-section">
      <div className="province-heading">
        <div>
          <Heading>{title}</Heading>
          {!hideIntro && <p>Elegí una provincia para ver sus propiedades, subastas y profesionales.</p>}
        </div>
        <label className="province-filter">
          <Search size={18} />
          <input
            aria-label="Buscar provincia"
            placeholder="Buscar provincia…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <div className="province-grid">
        {visible.map((p) => (
          <a key={p.slug} className="province-tile" href={"/provincias/" + p.slug}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={provinceImage(p)}
              alt={p.asset ? p.asset.place + " · " + p.name : "Ilustración de " + p.name}
              loading="lazy"
            />
            <div className="province-tile-body">
              <h3>{p.name}</h3>
              <ArrowUpRight size={19} />
            </div>
          </a>
        ))}
      </div>
      {!visible.length && <p>No se encontraron provincias. Probá otro nombre.</p>}
    </section>,
  );
}
