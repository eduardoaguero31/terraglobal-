"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useT } from "@/lib/site";
import type { GalleryPhoto } from "@/lib/province-data";

const categories: Record<string, string> = {
  paisaje: "Paisaje",
  ciudad: "Ciudad",
  arquitectura: "Arquitectura",
  produccion: "Producción",
  turismo: "Turismo",
  patrimonio: "Patrimonio",
};

/** Carrusel de fotos de la provincia, con vista ampliada en un <dialog>. */
export default function Gallery({ name, media }: { name: string; media: GalleryPhoto[] }) {
  const { L } = useT();
  const [open, setOpen] = useState<number | null>(null);
  const [current, setCurrent] = useState(0);
  const touchX = useRef<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const move = (step: number) => setCurrent((c) => (c + step + media.length) % media.length);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open !== null && !d.open) d.showModal();
    if (open === null && d.open) d.close();
  }, [open]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % media.length));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + media.length) % media.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, media.length]);

  if (!media.length) return null;
  const zoomed = open === null ? null : media[open];
  const photo = media[Math.min(current, media.length - 1)];

  return L(
    <section id="galeria" className="province-opportunities">
      <div className="province-block-head">
        <Camera />
        <div>
          <h2>Galería de {name}</h2>
          <p>Fotografías de la provincia con autoría y licencia de uso registradas.</p>
        </div>
      </div>
      <div
        className="gallery-carousel"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 40) move(dx < 0 ? 1 : -1);
        }}
      >
        <button className="gallery-slide" onClick={() => setOpen(current)} aria-label={"Ampliar: " + photo.caption}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={photo.file} src={photo.file} alt={photo.alt} width={photo.width} height={photo.height} decoding="async" />
        </button>
        {media.length > 1 && (
          <>
            <button className="gallery-arrow prev" aria-label="Foto anterior" onClick={() => move(-1)}>
              <ChevronLeft />
            </button>
            <button className="gallery-arrow next" aria-label="Foto siguiente" onClick={() => move(1)}>
              <ChevronRight />
            </button>
            <span className="gallery-count">
              {current + 1} / {media.length}
            </span>
          </>
        )}
        <div className="gallery-caption">
          <small>{categories[photo.category] || photo.category}</small>
          <span data-no-translate="true">{photo.caption}</span>
        </div>
      </div>
      {media.length > 1 && (
        <div className="gallery-dots" role="tablist" aria-label={"Fotos de " + name}>
          {media.map((m, i) => (
            <button
              key={m.file}
              role="tab"
              aria-selected={i === current}
              aria-label={"Foto " + (i + 1)}
              className={i === current ? "active" : ""}
              onClick={() => setCurrent(i)}
            />
          ))}
        </div>
      )}
      <dialog
        ref={dialog}
        className="gallery-dialog"
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === dialog.current && setOpen(null)}
      >
        {zoomed && open !== null && (
          <figure>
            <button className="gallery-close" aria-label="Cerrar" onClick={() => setOpen(null)}>
              <X />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={zoomed.file} alt={zoomed.alt} width={zoomed.width} height={zoomed.height} />
            <figcaption>
              <strong data-no-translate="true">{zoomed.caption}</strong>
              <span data-no-translate="true">
                Foto: {zoomed.author} ·{" "}
                {zoomed.licenseUrl ? (
                  <a href={zoomed.licenseUrl} target="_blank" rel="noopener noreferrer">
                    {zoomed.license}
                  </a>
                ) : (
                  zoomed.license
                )}{" "}
                ·{" "}
                <a href={zoomed.sourceUrl} target="_blank" rel="noopener noreferrer">
                  Wikimedia Commons
                </a>
              </span>
            </figcaption>
            {media.length > 1 && (
              <div className="gallery-nav-buttons">
                <button aria-label="Foto anterior" onClick={() => setOpen((open - 1 + media.length) % media.length)}>
                  <ChevronLeft />
                </button>
                <button aria-label="Foto siguiente" onClick={() => setOpen((open + 1) % media.length)}>
                  <ChevronRight />
                </button>
              </div>
            )}
          </figure>
        )}
      </dialog>
    </section>,
  );
}
