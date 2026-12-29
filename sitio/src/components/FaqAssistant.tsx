"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, CircleQuestionMark, X } from "lucide-react";
import { useT } from "@/lib/site";

type FaqItem = { q: string; a: string; link?: [string, string] };

export const faqSections: { title: string; items: FaqItem[] }[] = [
  {
    title: "Publicar",
    items: [
      {
        q: "¿Cómo publico una propiedad?",
        a: "Creá una cuenta o ingresá, andá a «Publicar» y completá los datos y las fotos.",
        link: ["Ir a Publicar", "/publicar"],
      },
      {
        q: "¿Qué puedo publicar?",
        a: "Venta, alquiler o subasta de casas, departamentos, terrenos, locales comerciales o industrias.",
      },
      {
        q: "¿Cuándo aparece mi publicación?",
        a: "Queda «En revisión» hasta que la aprueba el equipo. Te llega un email cuando está online o si necesita cambios.",
      },
      { q: "¿Cuánto tiempo queda publicada?", a: "30 días. Después pasa a «Vencida»." },
      { q: "¿Cuántas fotos puedo subir?", a: "Hasta 20 por publicación, de hasta 8 MB cada una." },
      {
        q: "¿Puedo editar o pausar mi publicación?",
        a: "Sí, desde «Mi cuenta». Si editás una publicación ya aprobada, vuelve a revisión.",
        link: ["Ir a Mi cuenta", "/mi-cuenta"],
      },
      {
        q: "¿Cómo marco la ubicación en el mapa?",
        a: "En el formulario tocás el mapa. La ubicación tiene que estar dentro de la provincia elegida.",
      },
    ],
  },
  {
    title: "Buscar y contactar",
    items: [
      {
        q: "¿Cómo busco propiedades?",
        a: "En «Propiedades», o entrando a cada provincia.",
        link: ["Ir a Propiedades", "/propiedades"],
      },
      { q: "¿Cómo contacto al anunciante?", a: "Desde la ficha de la propiedad, con el botón de WhatsApp o email." },
      {
        q: "¿Hay subastas?",
        a: "Sí. Cada provincia tiene un bloque de subastas y se pueden filtrar en el mapa.",
        link: ["Ver provincias", "/provincias"],
      },
    ],
  },
  {
    title: "Pedidos exclusivos",
    items: [
      {
        q: "¿Qué es un pedido exclusivo?",
        a: "Un formulario para contarnos lo que buscás o el problema que tenés con una propiedad o un alquiler.",
        link: ["Ir a Pedidos", "/pedidos"],
      },
      {
        q: "¿Qué tipo de consultas puedo hacer?",
        a: "Comprar, alquilar, vender o alquilar tu propiedad, problemas con una propiedad o un alquiler, subastas, consultas legales o de papeles, y otras.",
      },
      { q: "¿Necesito cuenta para hacer un pedido?", a: "Sí, tenés que ingresar para enviarlo." },
    ],
  },
  {
    title: "Provincias",
    items: [
      {
        q: "¿De dónde salen los datos de cada provincia?",
        a: "De fuentes oficiales (IGN, INDEC Censo 2022, SMN, Argentina.gob.ar, Ministerio de Economía). Cada dato tiene su fuente numerada. Donde no hay un dato verificado dice «Información no disponible».",
      },
      {
        q: "¿De dónde son las fotos?",
        a: "De Wikimedia Commons, con licencia libre. Cada foto muestra su autor y su licencia.",
      },
    ],
  },
  {
    title: "Cuenta e idioma",
    items: [
      {
        q: "Olvidé mi contraseña",
        a: "En la pantalla de ingreso usá la opción para restablecerla y te llega un email.",
        link: ["Ir a Ingresar", "/ingresar"],
      },
      {
        q: "¿En qué idiomas está el sitio?",
        a: "Español, inglés y portugués, desde el selector de idioma de arriba. La información de las provincias está en español.",
      },
    ],
  },
];

/** Botón flotante "¿Tenés dudas?" con las preguntas frecuentes. */
export default function FaqAssistant() {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="faq-assistant">
      {open && (
        <div
          className="faq-panel"
          id="faq-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="faq-title"
          tabIndex={-1}
          ref={panel}
        >
          <div className="faq-head">
            <strong id="faq-title">{t("Preguntas frecuentes")}</strong>
            <button
              className="faq-close"
              aria-label={t("Cerrar")}
              onClick={() => {
                setOpen(false);
                trigger.current?.focus();
              }}
            >
              <X size={18} />
            </button>
          </div>
          <div className="faq-body">
            {faqSections.map((section) => (
              <section key={section.title}>
                <h3>{t(section.title)}</h3>
                {section.items.map((item) => (
                  <details key={item.q}>
                    <summary>
                      {t(item.q)}
                      <ChevronDown size={16} aria-hidden="true" />
                    </summary>
                    <p>{t(item.a)}</p>
                    {item.link && (
                      <a className="faq-link" href={item.link[1]}>
                        {t(item.link[0])}
                      </a>
                    )}
                  </details>
                ))}
              </section>
            ))}
          </div>
        </div>
      )}
      <button
        ref={trigger}
        className="faq-trigger"
        aria-expanded={open}
        aria-controls="faq-panel"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X size={18} /> : <CircleQuestionMark size={18} />}
        <span>{t("¿Tenés dudas?")}</span>
      </button>
    </div>
  );
}
