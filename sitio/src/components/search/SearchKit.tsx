"use client";

/** Piezas comunes de los buscadores de provincia. */
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ChevronDown, Info, RotateCcw, Search, X } from "lucide-react";
import { useT } from "@/lib/site";
import type { Option, OptionGroup } from "@/lib/catalog";

/* ------------------------------------------------------------ desplegables */

/** Desplegable con opción múltiple, agrupado por categoría. */
export function MultiSelect({
  label,
  groups,
  value,
  onChange,
  placeholder = "Todas",
}: {
  label: string;
  groups: OptionGroup[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
}) {
  const { L } = useT();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  const all = groups.flatMap((g) => g.options);
  const chosen = all.filter((x) => value.includes(x.id));
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
  const toggleGroup = (g: OptionGroup) => {
    const ids = g.options.map((x) => x.id);
    const full = ids.every((id) => value.includes(id));
    onChange(full ? value.filter((v) => !ids.includes(v)) : [...new Set([...value, ...ids])]);
  };
  return L(
    <div className="tg-field tg-multi" ref={box}>
      <span className="tg-label">{label}</span>
      <button type="button" className="tg-multi-button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>{chosen.length === 0 ? placeholder : chosen.length === 1 ? chosen[0].label : chosen.length + " seleccionados"}</span>
        <ChevronDown size={16} />
      </button>
      {open && (
        <div className="tg-multi-panel" role="group" aria-label={label}>
          {groups.map((g) => {
            const ids = g.options.map((x) => x.id);
            const count = ids.filter((id) => value.includes(id)).length;
            return (
              <fieldset key={g.id}>
                <label className="tg-multi-group">
                  <input
                    type="checkbox"
                    checked={count === ids.length}
                    ref={(el) => {
                      if (el) el.indeterminate = count > 0 && count < ids.length;
                    }}
                    onChange={() => toggleGroup(g)}
                  />
                  {g.label}
                </label>
                {g.options.map((x) => (
                  <label key={x.id} className="tg-check">
                    <input type="checkbox" checked={value.includes(x.id)} onChange={() => toggle(x.id)} />
                    {x.label}
                  </label>
                ))}
              </fieldset>
            );
          })}
          <div className="tg-multi-foot">
            <button type="button" onClick={() => onChange([])}>
              Quitar selección
            </button>
            <button type="button" className="primary" onClick={() => setOpen(false)}>
              Listo
            </button>
          </div>
        </div>
      )}
    </div>,
  );
}

/** Botones de selección (única o múltiple), por ejemplo 1, 2, 3, 4+. */
export function Chips({
  label,
  options,
  value,
  onChange,
  multiple = false,
}: {
  label: string;
  options: (Option | string)[];
  value: string | string[];
  onChange: (value: any) => void; // eslint-disable-line @typescript-eslint/no-explicit-any
  multiple?: boolean;
}) {
  const { L } = useT();
  const list = options.map((x) => (typeof x === "string" ? { id: x, label: x } : x));
  const selected = (id: string) => (multiple ? (value as string[]).includes(id) : value === id);
  const click = (id: string) => {
    if (multiple) {
      const v = value as string[];
      onChange(v.includes(id) ? v.filter((x) => x !== id) : [...v, id]);
    } else onChange(value === id ? "" : id);
  };
  return L(
    <div className="tg-field">
      <span className="tg-label">{label}</span>
      <div className="tg-chips" role="group" aria-label={label}>
        {list.map((x) => (
          <button key={x.id} type="button" aria-pressed={selected(x.id)} onClick={() => click(x.id)}>
            {x.label}
          </button>
        ))}
      </div>
    </div>,
  );
}

/** Casillas de verificación. */
export function CheckList({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Option[];
  value: string[];
  onChange: (value: string[]) => void;
}) {
  const { L } = useT();
  return L(
    <div className="tg-field">
      <span className="tg-label">{label}</span>
      <div className="tg-checks">
        {options.map((x) => (
          <label key={x.id} className="tg-check">
            <input
              type="checkbox"
              checked={value.includes(x.id)}
              onChange={() => onChange(value.includes(x.id) ? value.filter((v) => v !== x.id) : [...value, x.id])}
            />
            {x.label}
          </label>
        ))}
      </div>
    </div>,
  );
}

/** Rango mínimo – máximo. */
export function Range({
  label,
  min,
  max,
  onMin,
  onMax,
}: {
  label: string;
  min: string;
  max: string;
  onMin: (v: string) => void;
  onMax: (v: string) => void;
}) {
  const { L } = useT();
  return L(
    <div className="tg-field">
      <span className="tg-label">{label}</span>
      <div className="tg-range">
        <input type="number" min="0" inputMode="numeric" placeholder="Mínimo" aria-label={label + " mínimo"} value={min} onChange={(e) => onMin(e.target.value)} />
        <span aria-hidden="true">–</span>
        <input type="number" min="0" inputMode="numeric" placeholder="Máximo" aria-label={label + " máximo"} value={max} onChange={(e) => onMax(e.target.value)} />
      </div>
    </div>,
  );
}

/** Formulario de búsqueda con el botón principal (con contador en vivo) y "Limpiar filtros". */
export function SearchForm({
  title,
  onSearch,
  onClear,
  buttonText,
  countText,
  children,
}: {
  title?: string;
  onSearch: () => void;
  onClear: () => void;
  buttonText: string;
  /** Contador en vivo, por ejemplo "Ver 18 opciones de turismo en Chaco". */
  countText?: string;
  children: ReactNode;
}) {
  const { L } = useT();
  return L(
    <form
      className="tg-search"
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onSearch();
      }}
    >
      {title && <h3 className="tg-search-title">{title}</h3>}
      {children}
      <div className="tg-actions">
        <button className="primary tg-search-button">
          <Search size={18} />
          <span>
            {buttonText}
            {countText && <small aria-live="polite">{countText}</small>}
          </span>
        </button>
        <button type="button" className="secondary" onClick={onClear}>
          <RotateCcw size={15} /> Limpiar filtros
        </button>
      </div>
    </form>,
  );
}

/** Lista de resultados con "Ver más". */
export function Results<T>({
  items,
  render,
  empty,
  step = 12,
  className = "tg-results",
}: {
  items: T[];
  render: (item: T) => ReactNode;
  empty: ReactNode;
  step?: number;
  className?: string;
}) {
  const { L } = useT();
  const [shown, setShown] = useState(step);
  useEffect(() => setShown(step), [items, step]);
  if (!items.length) return <div className="empty">{empty}</div>;
  return L(
    <>
      <div className={className}>{items.slice(0, shown).map(render)}</div>
      {items.length > shown && (
        <div className="tg-more">
          <button type="button" className="button-link" onClick={() => setShown(shown + step)}>
            Ver más resultados ({items.length - shown})
          </button>
        </div>
      )}
    </>,
  );
}

/* ------------------------------------------------------------ fichas */

const palette = ["#183e35", "#4f6f64", "#846937", "#5b6b8c", "#7a4f5a", "#3f6b4a", "#8a5a2b"];

/** Logotipo provisorio con las iniciales (las fichas de ejemplo no tienen logo). */
export function Monogram({ name, size = 52 }: { name: string; size?: number }) {
  const words = name
    .replace(/^(Dr|Dra|Esc|Arq|Ing|Agr|Cr|Cra|Corr|Mart|Tas|Vet|Agrim|M\.M\.O)\.?\s+/i, "")
    .split(/\s+/)
    .filter((w) => /^[A-ZÁÉÍÓÚÑ]/.test(w));
  const initials = (words[0]?.[0] ?? "") + (words[1]?.[0] ?? "");
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (
    <span
      className="tg-monogram"
      style={{ width: size, height: size, fontSize: size * 0.38, background: palette[h % palette.length] }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

export function DemoTag() {
  const { L } = useT();
  return L(
    <span className="tg-demo-tag" title="Ficha de ejemplo para la demostración">
      Ejemplo
    </span>,
  );
}

/** Aviso que se muestra al tocar un botón de contacto de una ficha de ejemplo. */
export function DemoNotice({ onClose }: { onClose: () => void }) {
  const { L } = useT();
  return L(
    <p className="tg-demo-notice" role="status">
      <Info size={16} />
      <span>
        Ficha de ejemplo: cuando la empresa o el profesional se registre, este botón abre su WhatsApp, su email, su
        teléfono o su sitio web.
      </span>
      <button type="button" aria-label="Cerrar aviso" onClick={onClose}>
        <X size={14} />
      </button>
    </p>,
  );
}

/** Ventana modal basada en <dialog>. */
export function Modal({
  open,
  onClose,
  title,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  const { L } = useT();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return L(
    <dialog
      ref={ref}
      className={"tg-modal" + (wide ? " wide" : "")}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      {open && (
        <>
          <button type="button" className="close" aria-label="Cerrar" onClick={onClose}>
            <X size={18} />
          </button>
          <h2>{title}</h2>
          {children}
        </>
      )}
    </dialog>,
  );
}

/** Formulario de consulta (lista de precios, martillero, empresa). Queda en "Pedidos" del panel. */
export function LeadForm({
  topic,
  subject,
  province,
  placeholder,
  button = "Enviar consulta",
  onDone,
}: {
  topic: string;
  subject: string;
  province: string;
  placeholder?: string;
  button?: string;
  onDone?: () => void;
}) {
  const { L } = useT();
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  async function send(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, topic, subject, province }),
      });
      const json = await res.json();
      if (!res.ok) throw Error(json.error);
      setSent(true);
      setMessage(json.message);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "No se pudo enviar la consulta.");
    } finally {
      setBusy(false);
    }
  }
  if (sent)
    return L(
      <div className="tg-lead-done">
        <p className="form-message" role="status">
          {message}
        </p>
        {onDone && (
          <button type="button" className="button-link" onClick={onDone}>
            Cerrar
          </button>
        )}
      </div>,
    );
  return L(
    <form className="tg-lead" onSubmit={send}>
      <label>
        Nombre y apellido
        <input required maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </label>
      <label>
        Email
        <input type="email" required maxLength={191} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </label>
      <label>
        Teléfono (opcional)
        <input maxLength={40} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      </label>
      <label>
        Consulta
        <textarea
          required
          minLength={5}
          maxLength={2000}
          placeholder={placeholder}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
        />
      </label>
      {message && (
        <p className="form-message" role="alert">
          {message}
        </p>
      )}
      <button className="primary" disabled={busy}>
        {busy ? "Enviando…" : button}
      </button>
      <small>Tu consulta llega al equipo de TERRAGLOBAL, que la deriva al responsable.</small>
    </form>,
  );
}

/* ------------------------------------------------------------ utilidades */

export const directionsUrl = (lat: number, lng: number) =>
  "https://www.google.com/maps/dir/?api=1&destination=" + lat.toFixed(5) + "," + lng.toFixed(5);

/** "1 opción" / "18 opciones". */
export const plural = (n: number, one: string, many: string) => n + " " + (n === 1 ? one : many);

/** Coincide un valor con un paso del tipo "3+" (3 o más) o "2" (exacto). */
export function matchStep(step: string, value: unknown) {
  if (!step) return true;
  const n = Number(value);
  if (!n) return false;
  return step.endsWith("+") ? n >= Number(step.slice(0, -1)) : n === Number(step);
}
