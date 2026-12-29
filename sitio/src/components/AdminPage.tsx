"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, ExternalLink, Pause, Pencil, Play, Star, Trash2, X } from "lucide-react";
import { isValidContent, useSite, useT, type SiteContent } from "@/lib/site";
import { provinceName } from "@/lib/provinces";
import { kindLabels, operationLabels, statusLabels, statuses, type Property } from "@/lib/properties";
import { commercialPlans, commercialStatuses } from "@/lib/commercial";
import { priceText } from "@/components/PropertyCard";
import PropertyEditor from "@/components/PropertyEditor";

/** Moderación de publicaciones. */
function Moderation() {
  const { L, language } = useT();
  const [status, setStatus] = useState("pendiente");
  const [items, setItems] = useState<Property[] | null>(null);
  const [editing, setEditing] = useState<Property | null>(null);
  const [message, setMessage] = useState("");

  async function load(s = status) {
    setItems(null);
    const res = await fetch("/api/admin/properties" + (s ? "?status=" + s : ""));
    setItems((await res.json()).items || []);
  }

  async function act(p: Property, action: string, extra: Record<string, unknown> = {}) {
    const res = await fetch("/api/properties/" + p.id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...extra }),
    });
    setMessage((await res.json()).error || "Listo: " + p.title);
    load();
  }

  async function remove(p: Property) {
    if (!confirm("¿Eliminar definitivamente esta publicación?")) return;
    await fetch("/api/properties/" + p.id, { method: "DELETE" });
    load();
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (editing) return <PropertyEditor item={editing} onSaved={() => load()} onClose={() => setEditing(null)} />;

  return L(
    <section>
      <div className="admin-filter">
        <label>
          Estado
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              load(e.target.value);
            }}
          >
            <option value="">Todas</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {statusLabels[s]}
              </option>
            ))}
          </select>
        </label>
        <button onClick={() => load()}>Actualizar</button>
      </div>
      {message && <p className="form-message">{message}</p>}
      {items === null ? (
        <p>Cargando…</p>
      ) : items.length ? (
        <div className="moderation-list">
          {items.map((p) => (
            <article key={p.id} className="moderation-card">
              <div className="moderation-photos">
                {p.images.slice(0, 4).map((img) => (
                  <img key={img.id} src={img.url} alt="" />
                ))}
                {!p.images.length && <span>Sin fotos</span>}
              </div>
              <div className="moderation-body">
                <div>
                  <span className={"status-pill status-" + p.status}>{statusLabels[p.status || ""]}</span>
                  {p.featured && <span className="badge featured-badge">Destacada</span>}
                </div>
                <h3 data-no-translate="true">{p.title}</h3>
                <small>
                  {operationLabels[p.operation]} · {kindLabels[p.kind]} ·{" "}
                  <span data-no-translate="true">{p.locality}</span>, {provinceName(p.province)} ·{" "}
                  <strong>{priceText(p, language)}</strong>
                </small>
                <p data-no-translate="true" className="pre clamp">
                  {p.description}
                </p>
                {p.auctionUrl && (
                  <a href={p.auctionUrl} target="_blank" rel="noopener noreferrer">
                    Enlace de la subasta <ExternalLink size={13} />
                  </a>
                )}
                {p.operation === "subasta" && (p.organizer || p.organizerLicense) && (
                  <small data-no-translate="true">
                    {[p.organizer, p.organizerLicense, p.organizerCollege, p.contactPhone, p.contactEmail, p.auctionPlace].filter(Boolean).join(" · ")}
                  </small>
                )}
                {!!p.documents?.length && (
                  <small>
                    Documentos:{" "}
                    {p.documents.map((d, i) => (
                      <span key={d.id}>
                        {i > 0 && " · "}
                        <a href={d.url} download={d.name} target="_blank" rel="noopener noreferrer" data-no-translate="true">
                          {d.name}
                        </a>
                      </span>
                    ))}
                  </small>
                )}
                <small data-no-translate="true">
                  {p.owner?.name} · {p.owner?.email} · {new Date(p.createdAt || "").toLocaleDateString("es-AR")}
                </small>
                <div className="owned-actions">
                  {p.status !== "publicada" && (
                    <button className="ok" onClick={() => act(p, "aprobar")}>
                      <Check size={15} /> Aprobar y publicar
                    </button>
                  )}
                  {["pendiente", "publicada"].includes(p.status || "") && (
                    <button
                      onClick={() => {
                        const reason = prompt("Motivo del rechazo (se envía al anunciante):");
                        if (reason !== null) act(p, "rechazar", { reason });
                      }}
                    >
                      <X size={15} /> Rechazar
                    </button>
                  )}
                  {p.status === "publicada" && (
                    <button onClick={() => act(p, "pausar")}>
                      <Pause size={15} /> Pausar
                    </button>
                  )}
                  {["pausada", "vencida"].includes(p.status || "") && (
                    <button onClick={() => act(p, "reactivar")}>
                      <Play size={15} /> Reactivar 30 días
                    </button>
                  )}
                  <button onClick={() => act(p, "destacar")}>
                    <Star size={15} /> {p.featured ? "Quitar destacado" : "Destacar"}
                  </button>
                  <button onClick={() => setEditing(p)}>
                    <Pencil size={15} /> Editar
                  </button>
                  {p.status === "publicada" && (
                    <a className="button-link" href={"/propiedades/" + p.slug} target="_blank">
                      Ver
                    </a>
                  )}
                  <button onClick={() => remove(p)} aria-label="Eliminar">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p>No hay publicaciones en este estado.</p>
      )}
    </section>,
  );
}

type ExclusiveRequest = {
  id: string;
  status: string;
  notes?: string;
  location: string;
  createdAt: string;
  name: string;
  email: string;
  details: string;
};

/** Pedidos exclusivos recibidos. */
function Requests() {
  const { L } = useT();
  const [items, setItems] = useState<ExclusiveRequest[] | null>(null);
  const [message, setMessage] = useState("");

  async function load() {
    const res = await fetch("/api/admin/requests");
    setItems((await res.json()).items || []);
  }

  async function save(id: string, status: string, notes: string) {
    const res = await fetch("/api/admin/requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, notes }),
    });
    setMessage((await res.json()).message || "Guardado");
    load();
  }

  useEffect(() => {
    load();
  }, []);

  return L(
    <section>
      {message && <p className="form-message">{message}</p>}
      {items === null ? (
        <p>Cargando…</p>
      ) : items.length ? (
        items.map((r) => <RequestItem key={r.id} r={r} onSave={save} />)
      ) : (
        <p>Todavía no hay pedidos exclusivos.</p>
      )}
    </section>,
  );
}

function RequestItem({ r, onSave }: { r: ExclusiveRequest; onSave: (id: string, status: string, notes: string) => void }) {
  const [status, setStatus] = useState(r.status);
  const [notes, setNotes] = useState(r.notes || "");
  return (
    <article className="source-card admin-item">
      <div className="admin-item-head">
        <h3 data-no-translate="true">{r.location}</h3>
        <small>{new Date(r.createdAt).toLocaleString("es-AR")}</small>
      </div>
      <p data-no-translate="true">
        <strong>{r.name}</strong> · <a href={"mailto:" + r.email}>{r.email}</a>
      </p>
      <p data-no-translate="true" className="pre">
        {r.details}
      </p>
      <div className="admin-inline">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Estado">
          <option value="nuevo">Nuevo</option>
          <option value="en_gestion">En gestión</option>
          <option value="cerrado">Cerrado</option>
        </select>
        <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notas internas" maxLength={3000} />
        <button onClick={() => onSave(r.id, status, notes)}>Guardar</button>
      </div>
    </article>
  );
}

type CommercialItem = {
  id: string;
  status: string;
  quote?: string;
  createdAt: string;
  payload?: {
    plan?: string;
    title?: string;
    location?: string;
    territory?: string;
    payment?: string;
    description?: string;
    name?: string;
    email?: string;
  };
};

/** Solicitudes comerciales (publicaciones pagas y publicidad). */
function Commercial() {
  const { L } = useT();
  const [items, setItems] = useState<CommercialItem[] | null>(null);
  const [message, setMessage] = useState("");

  async function load() {
    const res = await fetch("/api/commercial");
    setItems((await res.json()).items || []);
  }

  async function save(id: string, status: string, quote: string, notify: boolean) {
    const res = await fetch("/api/admin/commercial", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, quote, notify }),
    });
    const json = await res.json();
    setMessage(json.message || json.error);
    load();
  }

  useEffect(() => {
    load();
  }, []);

  return L(
    <section>
      <p className="fine-print">
        Flujo sugerido: cargá el precio y los datos de pago en «Cotización», marcá «Cotizada» y enviá el aviso por email.
        Cuando se acredite el pago, marcá «Pagada» y aprobá la publicación correspondiente.
      </p>
      {message && <p className="form-message">{message}</p>}
      {items === null ? (
        <p>Cargando…</p>
      ) : items.length ? (
        items.map((i) => <CommercialRow key={i.id} i={i} onSave={save} />)
      ) : (
        <p>Todavía no hay solicitudes comerciales.</p>
      )}
    </section>,
  );
}

function CommercialRow({
  i,
  onSave,
}: {
  i: CommercialItem;
  onSave: (id: string, status: string, quote: string, notify: boolean) => void;
}) {
  const [status, setStatus] = useState(i.status);
  const [quote, setQuote] = useState(i.quote || "");
  const [notify, setNotify] = useState(true);
  const d = i.payload || {};
  return (
    <article className="source-card admin-item">
      <div className="admin-item-head">
        <span className="badge">{commercialPlans.find((p) => p.id === d.plan)?.name || d.plan}</span>
        <small>{new Date(i.createdAt).toLocaleString("es-AR")}</small>
      </div>
      <h3 data-no-translate="true">{d.title}</h3>
      <p data-no-translate="true">
        {d.location} · {d.territory} · Pago: {d.payment}
      </p>
      <p data-no-translate="true" className="pre">
        {d.description}
      </p>
      <p data-no-translate="true">
        <strong>{d.name}</strong> · <a href={"mailto:" + d.email}>{d.email}</a>
      </p>
      <div className="admin-inline">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Estado">
          {commercialStatuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <input
          value={quote}
          onChange={(e) => setQuote(e.target.value)}
          placeholder="Cotización: precio, datos o link de pago"
          maxLength={300}
        />
        <label className="check">
          <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} /> Avisar por email
        </label>
        <button onClick={() => onSave(i.id, status, quote, notify)}>Guardar</button>
      </div>
    </article>
  );
}

/** Textos editables del sitio. */
function ContentEditor() {
  const { setContent } = useSite();
  const { L } = useT();
  const [content, setDraft] = useState<SiteContent | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch("/api/content");
    const json = await res.json();
    setDraft(json.content);
    setUpdatedAt(json.updatedAt);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!content) return;
    if (!isValidContent(content)) {
      setMessage("Revisá los campos. WhatsApp debe empezar con + y el código de país.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, expectedUpdatedAt: updatedAt }),
      });
      const json = await res.json();
      if (!res.ok) throw Error(json.error);
      setUpdatedAt(json.updatedAt);
      setContent(json.content);
      setMessage("Cambios guardados en el sitio.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "No se pudo guardar.");
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (!content) return <p>Cargando…</p>;

  return L(
    <form onSubmit={save} className="content-form">
      <label>
        Frase de portada
        <input required maxLength={140} value={content.tagline} onChange={(e) => setDraft({ ...content, tagline: e.target.value })} />
      </label>
      <label>
        Introducción
        <textarea required maxLength={350} value={content.intro} onChange={(e) => setDraft({ ...content, intro: e.target.value })} />
      </label>
      <label>
        Sobre Nosotros
        <textarea
          required
          maxLength={2500}
          rows={6}
          value={content.about}
          onChange={(e) => setDraft({ ...content, about: e.target.value })}
        />
      </label>
      <label>
        Email comercial
        <input type="email" maxLength={200} value={content.email} onChange={(e) => setDraft({ ...content, email: e.target.value })} />
      </label>
      <label>
        WhatsApp (formato internacional)
        <input
          type="tel"
          placeholder="+5493624000000"
          pattern="\+[1-9][0-9]{7,14}"
          maxLength={16}
          value={content.whatsapp}
          onChange={(e) => setDraft({ ...content, whatsapp: e.target.value })}
        />
      </label>
      <div className="admin-actions">
        <button className="primary" disabled={saving}>
          {saving ? "Guardando…" : "Guardar cambios"}
        </button>
        <button type="button" onClick={load}>
          Descartar cambios
        </button>
      </div>
      <p className="fine-print">Los textos personalizados se muestran tal como los escribís; no se traducen automáticamente.</p>
      {message && (
        <p role="status" className="form-message">
          {message}
        </p>
      )}
    </form>,
  );
}

const tabs = ["Publicaciones", "Pedidos exclusivos", "Solicitudes comerciales", "Contenido del sitio"];

/** Página /admin. */
export default function AdminPage() {
  const { session } = useSite();
  const { L } = useT();
  const [tab, setTab] = useState("Publicaciones");

  useEffect(() => {
    if (session && !session.user) window.location.replace("/ingresar?volver=%2Fadmin");
  }, [session]);

  if (!session?.user) return <p className="admin-panel">Cargando…</p>;

  return L(
    session.user.role !== "admin" ? (
      <main className="admin-panel">
        <h1>Administración</h1>
        <p role="alert">Tu cuenta no tiene permisos de administrador.</p>
      </main>
    ) : (
      <main className="admin-panel wide">
        <h1>Administración de TERRAGLOBAL</h1>
        <div className="tabs">
          {tabs.map((t) => (
            <button key={t} className={tab === t ? "active" : ""} aria-pressed={tab === t} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
        {tab === "Publicaciones" && <Moderation />}
        {tab === "Pedidos exclusivos" && <Requests />}
        {tab === "Solicitudes comerciales" && <Commercial />}
        {tab === "Contenido del sitio" && <ContentEditor />}
      </main>
    ),
  );
}
