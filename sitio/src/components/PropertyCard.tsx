"use client";

import { Building2, Gavel, ImageOff, MapPin } from "lucide-react";
import { formatPrice, type LanguageCode } from "@/lib/i18n";
import { useT } from "@/lib/site";
import { provinceName } from "@/lib/provinces";
import { kindLabels, operationLabels, surfaceText, type Property } from "@/lib/properties";

export function priceText(p: Property, language: LanguageCode) {
  return p.priceOnRequest || !p.price ? "Consultar precio" : formatPrice(p.price, p.currency, language);
}

/** Tarjeta de una publicación (listados, provincia, subastas). */
export default function PropertyCard({ p }: { p: Property }) {
  const { L, language } = useT();
  const image = p.images[0]?.url;
  return L(
    <article className={"property-card" + (p.featured ? " is-featured" : "")}>
      <a href={"/propiedades/" + p.slug} className="property-image">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={p.title} loading="lazy" />
        ) : (
          <span className="property-noimage">
            <ImageOff size={28} />
          </span>
        )}
        <span className={"badge " + (p.operation === "subasta" ? "auction" : "")}>
          {p.operation === "subasta" ? <Gavel size={12} /> : <Building2 size={12} />} {operationLabels[p.operation]}
        </span>
        {p.featured && <span className="badge featured-badge">Destacada</span>}
      </a>
      <div className="property-content">
        <small>
          <MapPin size={13} /> <span data-no-translate="true">{p.locality + ", " + provinceName(p.province)}</span>
        </small>
        <h3>
          <a href={"/propiedades/" + p.slug} data-no-translate="true">
            {p.title}
          </a>
        </h3>
        <div className="specs">
          {kindLabels[p.kind]}
          {p.surfaceTotal ? (
            <>
              <span>·</span> {surfaceText(p.kind, p.surfaceTotal)}
            </>
          ) : null}
          {p.rooms ? (
            <>
              <span>·</span> {p.rooms} amb.
            </>
          ) : null}
        </div>
        <div className="price-row">
          <div>
            <small>{p.operation === "subasta" ? "Base" : p.operation.startsWith("alquiler") ? "Alquiler" : "Precio"}</small>
            <strong>{priceText(p, language)}</strong>
          </div>
          <a className="button-link" href={"/propiedades/" + p.slug}>
            Ver detalle
          </a>
        </div>
      </div>
    </article>,
  );
}
