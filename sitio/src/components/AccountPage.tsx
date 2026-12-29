"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { ImageOff, Pause, Pencil, Plus, Trash2 } from "lucide-react";
import { useSite, useT } from "@/lib/site";
import { provinceName } from "@/lib/provinces";
import { operationLabels, statusLabels, type Property } from "@/lib/properties";
import { authClient } from "@/lib/auth-client";
import { CommercialRequests } from "@/components/CommercialPage";
import PropertyEditor from "@/components/PropertyEditor";

type UserRequest = { id: string; status: string; location: string; details: string };

const tabs = ["Mis publicaciones", "Mis pedidos", "Cotizaciones", "Seguridad"];

function Account() {
  const { session } = useSite();
  const { L } = useT();
  const params = useSearchParams();
  const [tab, setTab] = useState("Mis publicaciones");
  const [items, setItems] = useState<Property[] | null>(null);
  const [editing, setEditing] = useState<Property | "new" | null>(params.get("nueva") ? "new" : null);
  const [requests, setRequests] = useState<UserRequest[] | null>(null);
  const [message, setMessage] = useState("");

  async function load() {
    const res = await fetch("/api/mine/properties");
    if (res.ok) setItems((await res.json()).items);
  }

  async function act(p: Property, action: string) {
    const res = await fetch("/api/properties/" + p.id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const json = await res.json();
    setMessage(json.message || json.error);
    load();
  }

  async function remove(p: Property) {
    if (!confirm("¿Eliminar esta publicación y sus fotos? No se puede deshacer.")) return;
    const res = await fetch("/api/properties/" + p.id, { method: "DELETE" });
    const json = await res.json();
    setMessage(json.message || json.error);
    load();
  }

  useEffect(() => {
    if (session && !session.user)
      window.location.replace("/ingresar?volver=" + encodeURIComponent("/mi-cuenta" + window.location.search));
  }, [session]);

  useEffect(() => {
    if (!session?.user) return;
    load();
    fetch("/api/requests")
      .then((r) => r.json())
      .then((d) => setRequests(d.requests || []))
      .catch(() => setRequests([]));
  }, [session?.user]);

  if (!session?.user) return <p className="admin-panel">Cargando…</p>;
  const user = session.user;

  if (editing)
    return (
      <main className="admin-panel">
        <PropertyEditor
          item={editing === "new" ? null : editing}
          onSaved={(p) => {
            setEditing(p);
            load();
          }}
          onClose={() => {
            setEditing(null);
            window.history.replaceState(null, "", "/mi-cuenta");
          }}
        />
      </main>
    );

  return L(
    <main className="admin-panel">
      <div className="panel-head">
        <div>
          <h1>Mi cuenta</h1>
          <p data-no-translate="true">
            {user.displayName} · {user.email}
          </p>
        </div>
        <button className="primary" onClick={() => setEditing("new")}>
          <Plus size={17} /> Publicar una propiedad
        </button>
      </div>
      <div className="tabs">
        {tabs.map((t) => (
          <button key={t} className={tab === t ? "active" : ""} aria-pressed={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      {message && (
        <p className="form-message" role="status">
          {message}
        </p>
      )}
      {tab === "Mis publicaciones" &&
        (items === null ? (
          <p>Cargando…</p>
        ) : items.length === 0 ? (
          <div className="empty">
            <p>Todavía no publicaste propiedades. Cargá la primera: es gratis y la revisamos en menos de 48 h hábiles.</p>
            <button className="primary" onClick={() => setEditing("new")}>
              <Plus size={17} /> Publicar una propiedad
            </button>
          </div>
        ) : (
          <div className="owned-list">
            {items.map((p) => (
              <article key={p.id} className="owned-row">
                {p.images[0] ? (
                  <img src={p.images[0].url} alt="" />
                ) : (
                  <span className="owned-noimg">
                    <ImageOff size={20} />
                  </span>
                )}
                <div>
                  <span className={"status-pill status-" + p.status}>{statusLabels[p.status || ""]}</span>
                  <h3 data-no-translate="true">{p.title}</h3>
                  <small>
                    {operationLabels[p.operation]} · <span data-no-translate="true">{p.locality}</span>,{" "}
                    {provinceName(p.province)}
                    {p.expiresAt && p.status === "publicada" && (
                      <> · Vence el {new Date(p.expiresAt).toLocaleDateString("es-AR")}</>
                    )}
                  </small>
                  {p.status === "rechazada" && p.rejectReason && (
                    <small className="error-text" data-no-translate="true">
                      {p.rejectReason}
                    </small>
                  )}
                </div>
                <div className="owned-actions">
                  <button onClick={() => setEditing(p)}>
                    <Pencil size={15} /> Editar
                  </button>
                  {p.status === "publicada" && (
                    <button onClick={() => act(p, "pausar")}>
                      <Pause size={15} /> Pausar
                    </button>
                  )}
                  <button onClick={() => remove(p)} aria-label="Eliminar">
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ))}
      {tab === "Mis pedidos" && (
        <section>
          <p>
            Pedidos exclusivos que nos enviaste. <a href="/pedidos">Crear un pedido nuevo</a>
          </p>
          {requests === null ? (
            <p>Cargando…</p>
          ) : requests.length ? (
            requests.map((r) => (
              <article key={r.id} className="source-card">
                <span className="badge">
                  {r.status === "cerrado" ? "Cerrado" : r.status === "en_gestion" ? "En gestión" : "Recibido"}
                </span>
                <h3 data-no-translate="true">{r.location}</h3>
                <p data-no-translate="true" className="pre">
                  {r.details}
                </p>
              </article>
            ))
          ) : (
            <p>No hay pedidos guardados en esta cuenta.</p>
          )}
        </section>
      )}
      {tab === "Cotizaciones" && <CommercialRequests />}
      {tab === "Seguridad" && <ChangePassword />}
    </main>,
  );
}

function ChangePassword() {
  const { L } = useT();
  const [message, setMessage] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (data.newPassword !== data.newPassword2) {
      setMessage("Las contraseñas nuevas no coinciden.");
      return;
    }
    const { error } = await authClient.changePassword({
      currentPassword: data.currentPassword,
      newPassword: data.newPassword,
      revokeOtherSessions: true,
    });
    setMessage(error ? "No se pudo cambiar. Revisá la contraseña actual." : "Contraseña actualizada.");
    if (!error) form.reset();
  }

  return L(
    <form onSubmit={submit} className="auth-form narrow">
      <h2>Cambiar contraseña</h2>
      <label>
        Contraseña actual
        <input name="currentPassword" type="password" required autoComplete="current-password" />
      </label>
      <label>
        Nueva contraseña
        <input name="newPassword" type="password" required minLength={8} autoComplete="new-password" />
      </label>
      <label>
        Repetir nueva contraseña
        <input name="newPassword2" type="password" required minLength={8} autoComplete="new-password" />
      </label>
      <button className="primary">Guardar</button>
      <p className="fine-print">Si entrás con Google, la contraseña se administra desde tu cuenta de Google.</p>
      {message && <p className="form-message">{message}</p>}
    </form>,
  );
}

/** Página /mi-cuenta. */
export default function AccountPage() {
  return (
    <Suspense>
      <Account />
    </Suspense>
  );
}
