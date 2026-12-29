"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarClock, ExternalLink, FileText, Gavel, Mail, MapPin, MessageCircle, Share2 } from "lucide-react";
import { useSite, useT } from "@/lib/site";
import { provinceName } from "@/lib/provinces";
import { kindLabels, operationLabels, surfaceText, type Property } from "@/lib/properties";
import {
  commercialConditions,
  executionTypes,
  labelOf,
  legalStatuses,
  propertyAges,
  ruralInfrastructure,
  ruralWater,
  soilAptitudes,
  urbanAmenities,
  type Option,
} from "@/lib/catalog";
import PropertyCard, { priceText } from "@/components/PropertyCard";
import { whatsappLink } from "@/components/SiteShell";

/** Ficha de una publicación: galería, datos, ubicación, contacto y similares. */
export default function PropertyDetail({ p, similar }: { p: Property; similar: Property[] }) {
  const { content } = useSite();
  const { L, language, t } = useT();
  const [photo, setPhoto] = useState(0);
  // La dirección de la página solo existe en el navegador; en el HTML estático queda vacía.
  const [pageUrl, setPageUrl] = useState("");
  useEffect(() => setPageUrl(window.location.href), []);
  const phone = p.contactPhone || content.whatsapp;
  const message = t("Hola, me interesa esta propiedad de TERRAGLOBAL:") + " " + p.title + " " + pageUrl;
  const email = p.contactEmail || content.email;
  const province = provinceName(p.province);
  const labels = (list: Option[], ids?: string[]) => (ids || []).map((id) => labelOf(list, id)).filter(Boolean).join(", ");
  const specs: [string, string | number | null | undefined][] = [
    ["Operación", operationLabels[p.operation]],
    ["Tipo", kindLabels[p.kind]],
    ["Barrio / zona", p.barrio],
    ["Superficie total", surfaceText(p.kind, p.surfaceTotal)],
    ["Superficie cubierta", p.surfaceCovered ? Number(p.surfaceCovered).toLocaleString("es-AR") + " m²" : null],
    ["Ambientes", p.rooms],
    ["Dormitorios", p.bedrooms],
    ["Baños", p.bathrooms],
    ["Cocheras", p.garages],
    ["Comodidades", labels(urbanAmenities, p.amenities)],
    ["Aptitud del suelo", labels(soilAptitudes, p.soil)],
    ["Infraestructura", labels(ruralInfrastructure, p.infrastructure)],
    ["Recursos hídricos y acceso", labels(ruralWater, p.water)],
    ["Antigüedad", labelOf(propertyAges, p.age)],
    ["Situación jurídica", labelOf(legalStatuses, p.legal)],
    ["Condiciones comerciales", labels(commercialConditions, p.conditions)],
  ];
  const image = p.images[photo];

  return L(
    <main className="property-page">
      <div className="province-breadcrumb">
        <a href={"/provincias/" + p.province}>
          <ArrowLeft size={16} /> {province}
        </a>
        <span>
          Argentina / {province} / <span data-no-translate="true">{p.locality}</span>
        </span>
      </div>
      <div className="property-layout">
        <div>
          <div className="gallery">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image.url} alt={p.title} />
            ) : (
              <div className="property-noimage big" />
            )}
            {p.images.length > 1 && (
              <>
                <button
                  className="gallery-nav prev"
                  aria-label="Foto anterior"
                  onClick={() => setPhoto((photo - 1 + p.images.length) % p.images.length)}
                >
                  <ArrowLeft />
                </button>
                <button
                  className="gallery-nav next"
                  aria-label="Foto siguiente"
                  onClick={() => setPhoto((photo + 1) % p.images.length)}
                >
                  <ArrowRight />
                </button>
                <span className="gallery-count">
                  {photo + 1} / {p.images.length}
                </span>
              </>
            )}
          </div>
          {p.images.length > 1 && (
            <div className="thumbs">
              {p.images.map((img, i) => (
                <button key={img.id} className={i === photo ? "active" : ""} onClick={() => setPhoto(i)} aria-label={"Foto " + (i + 1)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
          <section className="property-description">
            <h2>Descripción</h2>
            <p className="pre" data-no-translate="true">
              {p.description}
            </p>
          </section>
          <section>
            <h2>Características</h2>
            <dl className="spec-list">
              {specs
                .filter(([, v]) => v !== null && v !== "" && v !== undefined)
                .map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
            </dl>
          </section>
          <section>
            <h2>Ubicación</h2>
            <p>
              <MapPin size={16} />{" "}
              <span data-no-translate="true">{[p.address, p.locality].filter(Boolean).join(", ")}</span>,{" "}
              {province}, Argentina
            </p>
            <iframe
              className="map"
              title="Mapa"
              loading="lazy"
              src={
                "https://maps.google.com/maps?output=embed&z=13&q=" +
                encodeURIComponent([p.address, p.locality, province, "Argentina"].filter(Boolean).join(", "))
              }
            />
          </section>
        </div>
        <aside className="property-aside">
          <span className={"badge " + (p.operation === "subasta" ? "auction" : "")}>{operationLabels[p.operation]}</span>
          <h1 data-no-translate="true">{p.title}</h1>
          <small>
            <MapPin size={14} /> <span data-no-translate="true">{p.locality}</span>,{" "}
            {province}
          </small>
          <div className="aside-price">
            <small>{p.operation === "subasta" ? "Precio base" : p.operation.startsWith("alquiler") ? "Alquiler" : "Precio"}</small>
            <strong>{priceText(p, language)}</strong>
          </div>
          {p.operation === "subasta" && (
            <div className="auction-box">
              <Gavel size={18} />
              <div>
                {p.auctionDate && (
                  <p>
                    <CalendarClock size={14} />{" "}
                    {new Date(p.auctionDate).toLocaleString("es-AR", {
                      dateStyle: "long",
                      timeStyle: "short",
                      // Hora argentina para todos: evita que cambie según el país del visitante
                      // (y el error de hidratación que tenía el original).
                      timeZone: "America/Argentina/Buenos_Aires",
                    })}
                  </p>
                )}
                {p.auctionEnd && (
                  <p>
                    <CalendarClock size={14} /> Cierre:{" "}
                    {new Date(p.auctionEnd).toLocaleString("es-AR", {
                      dateStyle: "long",
                      timeStyle: "short",
                      timeZone: "America/Argentina/Buenos_Aires",
                    })}
                  </p>
                )}
                {p.executionType && <p>Ejecución: {labelOf(executionTypes, p.executionType)}</p>}
                {p.organizer && (
                  <p>
                    Organiza: <span data-no-translate="true">{p.organizer}</span>
                    {p.organizerLicense && <span data-no-translate="true"> · {p.organizerLicense}</span>}
                  </p>
                )}
                {p.organizerCollege && <p data-no-translate="true">{p.organizerCollege}</p>}
                {!!p.documents?.length && (
                  <ul className="tg-docs">
                    {p.documents.map((d) => (
                      <li key={d.id}>
                        <a href={d.url} download={d.name} target="_blank" rel="noopener noreferrer">
                          <FileText size={14} /> <span data-no-translate="true">{d.name}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
                <small>La subasta se realiza en la plataforma del organizador, con sus propias condiciones.</small>
              </div>
            </div>
          )}
          {p.operation === "subasta" && p.auctionUrl && (
            <a className="primary button-link" href={p.auctionUrl} target="_blank" rel="noopener noreferrer">
              Ir a la subasta / Ofertar <ExternalLink size={16} />
            </a>
          )}
          {phone && (
            <a className="primary button-link whatsapp" href={whatsappLink(phone, message)} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={17} /> Consultar por WhatsApp
            </a>
          )}
          {email && (
            <a
              className="button-link"
              href={
                "mailto:" +
                email +
                "?subject=" +
                encodeURIComponent("Consulta: " + p.title) +
                "&body=" +
                encodeURIComponent(message)
              }
            >
              <Mail size={16} /> Consultar por email
            </a>
          )}
          <button
            className="button-link"
            onClick={() => {
              if (navigator.share) navigator.share({ title: p.title, url: window.location.href }).catch(() => {});
              else navigator.clipboard?.writeText(window.location.href);
            }}
          >
            <Share2 size={16} /> Compartir
          </button>
          <p className="fine-print">
            Confirmá documentación, estado y condiciones directamente con el anunciante antes de operar. TERRAGLOBAL no
            interviene en la operación.
          </p>
        </aside>
      </div>
      {similar.length > 0 && (
        <section className="similar">
          <h2>Más propiedades en {province}</h2>
          <div className="property-grid">
            {similar.map((s) => (
              <PropertyCard key={s.id} p={s} />
            ))}
          </div>
        </section>
      )}
    </main>,
  );
}
