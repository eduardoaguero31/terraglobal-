"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Building2, Check, CreditCard, Landmark, Megaphone } from "lucide-react";
import { T, useSite, useT } from "@/lib/site";
import { commercialPlans, paymentOptions } from "@/lib/commercial";

type CommercialRequest = {
  id: string;
  status: string;
  payload: {
    title: string;
    plan: string;
    location: string;
    territory?: string;
    description: string;
    payment: string;
    name: string;
    email: string;
  };
};

/** Lista de solicitudes comerciales (en Mi cuenta y en el panel de administración). */
export function CommercialRequests() {
  const [items, setItems] = useState<CommercialRequest[]>([]);
  const [admin, setAdmin] = useState(false);
  const [status, setStatus] = useState("Cargando solicitudes…");

  async function load() {
    setStatus("Cargando solicitudes…");
    try {
      const res = await fetch("/api/commercial");
      const data = await res.json();
      if (!res.ok) throw Error(data.error);
      setItems(data.items);
      setAdmin(data.admin);
      setStatus("");
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "No se pudo cargar.");
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <T>
      <section className="commercial-requests">
        <h2>{admin ? "Solicitudes de publicaciones y publicidad" : "Mis publicaciones y campañas"}</h2>
        <p>Las solicitudes esperan cotización y aprobación. No son anuncios publicados ni pagos acreditados.</p>
        <button onClick={load}>Actualizar solicitudes</button>
        {status && <p role="status">{status}</p>}
        {!status && !items.length && <p>Todavía no hay solicitudes comerciales.</p>}
        {items.map((item) => (
          <article key={item.id} className="source-card">
            <span className="badge">{item.status}</span>
            <h3>{item.payload.title}</h3>
            <p>
              {commercialPlans.find((p) => p.id === item.payload.plan)?.name} · {item.payload.location} ·{" "}
              {item.payload.territory || "Dentro de Argentina"}
            </p>
            <p>{item.payload.description}</p>
            <p>Preferencia de pago: {item.payload.payment}</p>
            {admin && (
              <p>
                {item.payload.name} · <a href={"mailto:" + item.payload.email}>{item.payload.email}</a>
              </p>
            )}
            <small>Referencia: {item.id}</small>
          </article>
        ))}
      </section>
    </T>
  );
}

/** Página /publicar: modalidades comerciales y pedido de cotización. */
export default function CommercialPage() {
  const { L } = useT();
  const { session } = useSite();
  const [group, setGroup] = useState("Publicaciones");
  const [plan, setPlan] = useState("individual");
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const selected = commercialPlans.find((p) => p.id === plan)!;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const body = { ...Object.fromEntries(new FormData(e.currentTarget)), plan };
      const res = await fetch("/api/commercial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.status === 401) {
        setMessage("Ingresá o creá una cuenta para enviar la solicitud. Tus datos quedan en el formulario.");
        return;
      }
      if (!res.ok) throw Error(data.error);
      setMessage(data.message);
      setTitle("");
      setLocation("");
      setDescription("");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "No se pudo guardar. Intentá nuevamente.");
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    // Plan elegido en otra página (por ejemplo "¿Organizás subastas?") antes de llegar acá.
    try {
      const saved = sessionStorage.getItem("terraglobal-commercial-choice");
      if (saved) {
        const choice = JSON.parse(saved);
        if (commercialPlans.some((p) => p.id === choice.plan)) {
          setPlan(choice.plan);
          setLocation(choice.location || "");
        }
        sessionStorage.removeItem("terraglobal-commercial-choice");
      }
    } catch {}
    const onChoice = (e: Event) => {
      const choice = (e as CustomEvent<{ plan: string; location?: string }>).detail;
      if (commercialPlans.some((p) => p.id === choice?.plan)) {
        setPlan(choice.plan);
        setLocation(choice.location || "");
      }
    };
    window.addEventListener("terraglobal-commercial", onChoice);
    return () => window.removeEventListener("terraglobal-commercial", onChoice);
  }, []);

  return L(
    <section className="commercial-section" id="publicar">
      <div className="commercial-intro">
        <div>
          <h1>Publicar</h1>
          <p>Publicá una propiedad o tu marca. Elegí una modalidad y pedí tu cotización en pesos.</p>
        </div>
        <div className="commercial-seal">
          <Megaphone size={34} />
          <strong>Sin renovación automática</strong>
        </div>
      </div>
      <div className="tabs">
        {["Publicaciones", "Publicidad"].map((g) => (
          <button key={g} aria-pressed={group === g} className={group === g ? "active" : ""} onClick={() => setGroup(g)}>
            {g}
          </button>
        ))}
      </div>
      <div className="commercial-plans">
        {commercialPlans
          .filter((p) => p.group === group)
          .map((p) => (
            <article key={p.id} className={"commercial-plan " + (p.id === "destacada" ? "featured" : "")}>
              {p.group === "Publicaciones" ? <Building2 /> : <Megaphone />}
              <small>{p.billing}</small>
              <h3>{p.name}</h3>
              <p>{p.detail}</p>
              <div className="plan-term">
                <Check size={16} />
                {p.term}
              </div>
              <strong>A cotizar en ARS</strong>
              <button
                onClick={() => {
                  setPlan(p.id);
                  setMessage("");
                  form.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                  form.current?.querySelector<HTMLInputElement>('input[name="title"]')?.focus({ preventScroll: true });
                }}
              >
                Solicitar cotización <ArrowUpRight size={17} />
              </button>
            </article>
          ))}
      </div>
      <p className="fine-print">Sujeto a disponibilidad. No se garantizan visitas, consultas ni ventas.</p>
      <div className="commercial-form-layout">
        <form ref={form} onSubmit={submit} className="commercial-form">
          <h3>Pedí tu cotización</h3>
          <label>
            Modalidad
            <select value={plan} onChange={(e) => setPlan(e.target.value)}>
              {commercialPlans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Título de la publicación o campaña
            <input
              name="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={120}
              placeholder="Ej.: Terreno en El Trapiche / Estudio profesional"
            />
          </label>
          <label>
            Alcance de la publicación
            <select name="territory" required>
              <option>Dentro de Argentina</option>
              <option>En el exterior</option>
            </select>
          </label>
          <label>
            Provincia o zona de interés
            <input
              name="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
              maxLength={160}
              placeholder="Provincia y localidad"
            />
          </label>
          <label>
            Descripción
            <textarea
              name="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              maxLength={2000}
              placeholder="Propiedad, características, precio y moneda; o marca, servicio y objetivo de la campaña."
            />
          </label>
          <div className="commercial-fields">
            <label>
              Nombre o empresa
              <input name="name" required maxLength={100} autoComplete="name" />
            </label>
            <label>
              Email de contacto
              <input name="email" required type="email" maxLength={200} autoComplete="email" />
            </label>
          </div>
          <label>
            Cómo preferirías pagar
            <select name="payment">
              {paymentOptions.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
          <p className="fine-print">Te enviamos la cotización por email. No ingreses datos de tarjeta ni claves.</p>
          <label className="check">
            <input type="checkbox" required /> Autorizo guardar estos datos para gestionar mi solicitud.
          </label>
          <button className="primary" disabled={saving}>
            {saving ? "Guardando…" : "Enviar solicitud de cotización"}
          </button>
          {session && !session.user && (
            <p className="fine-print">
              Para enviar la solicitud necesitás <a href="/ingresar?volver=%2Fpublicar">ingresar o crear una cuenta</a>.
            </p>
          )}
          {message && (
            <p role="status" className="form-message">
              {message}
            </p>
          )}
        </form>
        <aside className="commercial-preview">
          <span className="eyebrow">VISTA PREVIA · NO PUBLICADA</span>
          <div className="preview-icon">{selected.group === "Publicidad" ? <Megaphone size={42} /> : <Building2 size={42} />}</div>
          <span className="badge">{selected.group === "Publicidad" ? "Publicidad / Patrocinado" : selected.name}</span>
          <h3>{title || "Así se presentará tu propuesta"}</h3>
          <small>{location || "Provincia y localidad"}</small>
          <p>{description || "Completá el formulario para ver tu aviso."}</p>
          <hr />
          <p>
            <strong>{selected.billing}</strong>
            <br />
            {selected.term}
            <br />
            Importe final a cotizar en ARS
          </p>
          <ol>
            <li>Enviás tu solicitud.</li>
            <li>Se revisa y se prepara el presupuesto.</li>
            <li>Aceptás el precio y realizás el pago.</li>
            <li>El aviso se activa al aprobarse y acreditarse el pago.</li>
          </ol>
        </aside>
      </div>
      <div className="commercial-payments">
        <div>
          <CreditCard />
          <h3>Mercado Pago</h3>
          <p>Tarjetas y otros medios.</p>
          <a href="https://www.mercadopago.com.ar/developers/es/docs/checkout-pro/overview" target="_blank" rel="noopener noreferrer">
            Conocer la opción
          </a>
        </div>
        <div>
          <Landmark />
          <h3>Transferencia bancaria</h3>
          <p>Por CBU o alias. Los datos llegan con la cotización.</p>
        </div>
        <div>
          <CreditCard />
          <h3>Payway / link de pago</h3>
          <p>Enlace de pago al aceptar la cotización.</p>
          <a href="https://www.payway.com.ar/cobrar-con-link-de-pago" target="_blank" rel="noopener noreferrer">
            Conocer la opción
          </a>
        </div>
      </div>
    </section>,
  );
}
