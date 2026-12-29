"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import traducciones from "@/data/traducciones.json";
import { flags } from "@/lib/flags";

export type LanguageCode = "es" | "en" | "pt";

export const languages: {
  code: LanguageCode;
  label: string;
  name: string;
  flag: keyof typeof flags;
  locale: string;
  rtl?: boolean;
}[] = [
  { code: "es", label: "ES", name: "Español", flag: "es", locale: "es-AR" },
  { code: "en", label: "EN", name: "English", flag: "gb", locale: "en-US" },
  { code: "pt", label: "PT", name: "Português", flag: "br", locale: "pt-BR" },
];

const STORAGE_KEY = "terraglobal-language-v1";
const dictionaries = traducciones as Record<string, Record<string, string>>;

let current: LanguageCode = "es";
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

function isLanguage(value: unknown): value is LanguageCode {
  return languages.some((l) => l.code === value);
}

function setLanguage(code: LanguageCode) {
  if (!isLanguage(code)) return;
  current = code;
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {}
  notify();
}

/** Idioma activo. Se guarda en localStorage y se sincroniza entre pestañas. */
export function useLanguage(): LanguageCode {
  const language = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    () => current,
    () => "es" as LanguageCode,
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && isLanguage(saved) && saved !== current) {
        current = saved;
        notify();
      }
    } catch {}
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      current = isLanguage(e.newValue) ? e.newValue : "es";
      notify();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    const lang = languages.find((l) => l.code === language)!;
    document.documentElement.lang = lang.code;
    document.documentElement.dir = lang.rtl ? "rtl" : "ltr";
  }, [language]);

  return language;
}

/** Traduce un texto en español al idioma pedido usando el diccionario. */
export function translate(text: string, language: LanguageCode): string {
  if (language === "es") return text;
  const key = text.trim();
  if (!key) return text;
  const dict = dictionaries[language] || {};
  let result = dict[key];
  if (!result) {
    const match = Object.keys(dict).find((k) => k.toLocaleLowerCase() === key.toLocaleLowerCase());
    if (match) {
      result = dict[match];
      if (key === key.toUpperCase()) result = result.toLocaleUpperCase();
    }
  }
  if (!result) {
    const m = key.match(/^(\d+) fuentes$/);
    if (m) {
      const locale = languages.find((l) => l.code === language)?.locale;
      result = new Intl.NumberFormat(locale).format(Number(m[1])) + " " + (dict.fuentes || "sources");
    }
  }
  if (!result && key.startsWith("Imagen ilustrativa de ")) {
    result = (dict["Imagen ilustrativa de"] || "Illustration of") + " " + translate(key.slice(22), language);
  }
  if (!result && key.startsWith("Pedido guardado. Referencia:")) {
    result = key
      .replace("Pedido guardado. Referencia:", dict["Pedido guardado. Referencia:"] || "Request saved. Reference:")
      .replace(
        ". Aún no se envían notificaciones comerciales.",
        dict[". Aún no se envían notificaciones comerciales."] || "",
      )
      .replace(
        ". Te vamos a responder por email.",
        dict[". Te vamos a responder por email."] || ". Te vamos a responder por email.",
      );
  }
  if (!result) return text;
  const at = text.indexOf(key);
  return text.slice(0, at) + result + text.slice(at + key.length);
}

/**
 * Recorre un árbol de React y traduce los textos y los atributos visibles
 * (placeholder, aria-label, title, alt). Respeta data-no-translate.
 */
export function translateTree(node: React.ReactNode, language: LanguageCode): React.ReactNode {
  if (typeof node === "string") return translate(node, language);
  if (Array.isArray(node)) return React.Children.map(node, (child) => translateTree(child, language));
  if (!React.isValidElement(node)) return node;
  const props = node.props as Record<string, unknown>;
  if (props["data-no-translate"]) return node;
  const next: Record<string, unknown> = {};
  for (const attr of ["placeholder", "aria-label", "title", "alt"]) {
    if (typeof props[attr] === "string") next[attr] = translate(props[attr] as string, language);
  }
  if (node.type === "option" && props.value === undefined && typeof props.children === "string") {
    next.value = props.children;
  }
  if (props.children !== undefined) next.children = translateTree(props.children as React.ReactNode, language);
  return React.cloneElement(node, next);
}

/** Formatea un precio: "USD 65.000". */
export function formatPrice(amount: number, currency: string, language: LanguageCode) {
  const locale = languages.find((l) => l.code === language)?.locale || "es-AR";
  return currency + " " + new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(amount);
}

/** Selector de idioma del encabezado. */
export function LanguageSelector() {
  const language = useLanguage();
  const active = languages.find((l) => l.code === language)!;
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    root.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus();
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const flag = (l: (typeof languages)[number]) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={flags[l.flag]} width="24" height="17" alt="" aria-hidden="true" />
  );

  function onListKey(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      trigger.current?.focus();
      return;
    }
    const options = [...(root.current?.querySelectorAll<HTMLElement>('[role="option"]') || [])];
    const at = options.indexOf(document.activeElement as HTMLElement);
    let next = at;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (at + 1) % options.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (at - 1 + options.length) % options.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = options.length - 1;
    else return;
    e.preventDefault();
    options[next]?.focus();
  }

  return (
    <div className="language-control" ref={root} data-no-translate="true">
      <button
        type="button"
        ref={trigger}
        className="language-trigger"
        aria-label={translate("Elegir idioma", language) + ": " + active.name}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls="terraglobal-languages"
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        {flag(active)}
        <span>{active.label}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
      {open && (
        <div className="language-panel">
          <div className="language-panel-heading">
            {translate("Idioma de la página", language)} <span>{languages.length}</span>
          </div>
          <div
            className="language-options"
            role="listbox"
            id="terraglobal-languages"
            aria-label={translate("Idiomas", language)}
            onKeyDown={onListKey}
          >
            {languages.map((l) => (
              <button
                key={l.code}
                type="button"
                role="option"
                aria-selected={language === l.code}
                lang={l.code}
                onClick={() => {
                  setLanguage(l.code);
                  setOpen(false);
                  trigger.current?.focus();
                }}
              >
                {flag(l)}
                <span className="language-native" dir={l.rtl ? "rtl" : "ltr"}>
                  {l.name}
                </span>
                <span className="language-code">{l.label}</span>
                {language === l.code && <span aria-hidden="true">✓</span>}
              </button>
            ))}
          </div>
          <p>
            {translate(
              "Traducciones automáticas revisables. Los anuncios externos conservan su idioma original.",
              language,
            )}
          </p>
        </div>
      )}
    </div>
  );
}
