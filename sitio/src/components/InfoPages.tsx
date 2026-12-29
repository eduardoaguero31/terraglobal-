"use client";

import { useState, type FormEvent } from "react";
import { MessageCircle, Send } from "lucide-react";
import { defaultContent, useSite, useT } from "@/lib/site";
import { directoryProvinces } from "@/components/LocalDirectory";
import { whatsappLink } from "@/components/SiteShell";

const topics = [
  "Quiero comprar",
  "Quiero alquilar",
  "Quiero vender o alquilar mi propiedad",
  "Tengo un problema con una propiedad o un alquiler",
  "Subastas",
  "Consulta legal o de papeles",
  "Otra consulta",
];
const budgetTopics = ["Quiero comprar", "Quiero alquilar"];
const propertyTypes = ["Casa", "Departamento", "Campo", "Terreno", "Comercial", "Industria", "Otro"];

/** Formulario de consulta (Pedidos Exclusivos); lo envía a /api/requests. */
function RequestForm() {
  const { session } = useSite();
  const { L } = useT();
  const user = session?.user;
  const [topic, setTopic] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [needsLogin, setNeedsLogin] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setSending(true);
    setResult(null);
    setNeedsLogin(false);
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = await res.json();
      if (res.status === 401) setNeedsLogin(true);
      setResult({ ok: res.ok, text: data.message || data.error });
      if (res.ok) {
        form.reset();
        setTopic("");
      }
    } catch {
      setResult({ ok: false, text: "No se pudo enviar. Tus datos quedan en el formulario." });
    } finally {
      setSending(false);
    }
  }

  return L(
    <form key={user?.email || "visitante"} className="request-form" onSubmit={submit}>
      <h2>Hacé tu consulta</h2>
      <label>
        ¿Sobre qué es tu consulta?
        <select name="topic" required value={topic} onChange={(e) => setTopic(e.target.value)}>
          <option value="" disabled>
            Elegí una opción
          </option>
          {topics.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label>
        Contanos tu consulta o problema
        <textarea
          name="details"
          required
          minLength={10}
          maxLength={2000}
          rows={6}
          placeholder="Ej.: el inquilino no paga hace dos meses, ¿qué puedo hacer? / Busco un departamento de 2 ambientes cerca del centro."
        />
      </label>
      <div className="request-row">
        <label>
          Provincia
          <select name="province" required defaultValue="">
            <option value="" disabled>
              Elegí una provincia
            </option>
            {directoryProvinces.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>
            Localidad <small>(opcional)</small>
          </span>
          <input name="locality" maxLength={100} />
        </label>
      </div>
      <label>
        <span>
          Tipo de propiedad <small>(opcional)</small>
        </span>
        <select name="propertyType" defaultValue="">
          <option value="">Sin especificar</option>
          {propertyTypes.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      {budgetTopics.includes(topic) && (
        <div className="request-row request-budget">
          <label>
            Moneda
            <select name="currency" defaultValue="USD">
              <option>USD</option>
              <option>ARS</option>
            </select>
          </label>
          <label>
            <span>
              Presupuesto mínimo <small>(opcional)</small>
            </span>
            <input name="minBudget" type="number" min="0" step="1" />
          </label>
          <label>
            <span>
              Presupuesto máximo <small>(opcional)</small>
            </span>
            <input name="maxBudget" type="number" min="1" step="1" />
          </label>
        </div>
      )}
      <div className="request-row">
        <label>
          Nombre
          <input name="name" required maxLength={100} autoComplete="name" defaultValue={user?.displayName || ""} />
        </label>
        <label>
          Email
          <input name="email" type="email" required maxLength={200} autoComplete="email" defaultValue={user?.email || ""} />
        </label>
      </div>
      <label>
        <span>
          Teléfono <small>(opcional)</small>
        </span>
        <input name="phone" type="tel" maxLength={40} autoComplete="tel" />
      </label>
      <label className="check">
        <input type="checkbox" required /> Acepto la política de privacidad y autorizo guardar estos datos para responder
        mi consulta.
      </label>
      <button className="primary" disabled={sending}>
        <Send size={17} /> {sending ? "Enviando…" : "Enviar consulta"}
      </button>
      {session && !user && !needsLogin && (
        <p className="fine-print">
          Para enviar la consulta necesitás <a href="/ingresar?volver=%2Fpedidos">ingresar o crear una cuenta</a>.
        </p>
      )}
      {result && (
        <p role="status" className={"form-message" + (result.ok ? "" : " error")}>
          {result.text}
          {needsLogin && (
            <>
              {" "}
              <a href="/ingresar?volver=%2Fpedidos">Ingresar o crear cuenta</a>
            </>
          )}
        </p>
      )}
    </form>,
  );
}

/** Página /nosotros. */
export function AboutPage() {
  const { content } = useSite();
  const { L } = useT();
  return L(
    <main className="page-main">
      <div className="page-head">
        <h1>Sobre Nosotros</h1>
      </div>
      <section id="nosotros" className="section about">
        <h2>Quiénes somos</h2>
        <p data-no-translate={content.about !== defaultContent.about}>{content.about}</p>
      </section>
      <section className="section about">
        <h2>Contacto</h2>
        <div className="contact-links">
          {content.whatsapp && (
            <a
              className="primary button-link"
              href={whatsappLink(content.whatsapp, "Hola TERRAGLOBAL, quiero hacer una consulta.")}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={17} /> Escribir por WhatsApp
            </a>
          )}
          {content.email && (
            <a data-no-translate="true" href={"mailto:" + content.email}>
              {content.email}
            </a>
          )}
          {!content.email && !content.whatsapp && (
            <p>Pronto vas a encontrar acá el WhatsApp y el email comercial de TERRAGLOBAL.</p>
          )}
          <a className="primary button-link" href="/pedidos">
            Hacer una consulta
          </a>
        </div>
      </section>
    </main>,
  );
}

/** Página /pedidos. */
export function RequestsPage() {
  const { L } = useT();
  return L(
    <main className="page-main">
      <div className="page-head">
        <h1>Pedidos Exclusivos</h1>
        <p>Comprar, alquilar, vender o resolver un problema con una propiedad: escribinos y te respondemos.</p>
      </div>
      <section id="pedidos" className="request-layout">
        <RequestForm />
        <aside className="exclusive request-aside">
          <h2>Cómo sigue</h2>
          <ol className="steps">
            <li>Enviás tu consulta.</li>
            <li>La revisa el equipo de TERRAGLOBAL.</li>
            <li>Te respondemos por email.</li>
          </ol>
          <p>Podés ver tus consultas en Mi cuenta.</p>
        </aside>
      </section>
    </main>,
  );
}
