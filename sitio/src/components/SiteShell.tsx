"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { LogOut, Menu, MessageCircle, ShieldCheck, UserRound, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { LanguageSelector } from "@/lib/i18n";
import { useSite, useT } from "@/lib/site";
import BrandName from "@/components/BrandName";
import FaqAssistant from "@/components/FaqAssistant";

const navItems: [string, string][] = [
  ["Propiedades", "/propiedades"],
  ["Subastas", "/subastas"],
  ["Industrias", "/industrias"],
  ["Profesionales", "/profesionales"],
  ["Provincias", "/provincias"],
  ["Publicar", "/publicar"],
];

export function whatsappLink(phone: string, text?: string) {
  return "https://wa.me/" + phone.replace(/\D/g, "") + (text ? "?text=" + encodeURIComponent(text) : "");
}

/** Encabezado, pie, asistente de preguntas y ventana de diálogo comunes a todas las páginas. */
export default function SiteShell({ children }: { children: React.ReactNode }) {
  const { content, session, modal, openModal, refreshSession } = useSite();
  const { L } = useT();
  const pathname = usePathname() || "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [message, setMessage] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const user = session?.user;

  async function signOut() {
    await authClient.signOut();
    await refreshSession();
    window.location.assign("/");
  }

  useEffect(() => {
    setMenuOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (modal) {
      if (!dialog.current?.open) dialog.current?.showModal();
      setMessage("");
    } else {
      dialog.current?.close();
    }
  }, [modal]);

  const loginHref = "/ingresar?volver=" + encodeURIComponent(pathname || "/");
  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      {L(
        <header>
          <a className="brand" href="/">
            <BrandName />
          </a>
          <button className="mobile" aria-label="Abrir menú" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X /> : <Menu />}
          </button>
          <nav className={menuOpen ? "open" : ""}>
            {navItems.map(([label, href]) => (
              <a
                key={href}
                href={href}
                aria-current={isCurrent(href) ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </a>
            ))}
            <button onClick={() => openModal("contact")}>Contacto</button>
            {!user && (
              <a className="nav-login-mobile" href={loginHref}>
                Ingresar
              </a>
            )}
          </nav>
          <button className="contact-button" onClick={() => openModal("contact")}>
            <MessageCircle size={16} /> WhatsApp
          </button>
          {session && !user && (
            <a className="account-button" href={loginHref}>
              <UserRound size={16} /> Ingresar
            </a>
          )}
          {user && (
            <div className="user-menu">
              <button
                className="account-button"
                aria-expanded={userMenuOpen}
                onClick={() => setUserMenuOpen(!userMenuOpen)}
              >
                <UserRound size={16} /> <span data-no-translate="true">{user.displayName.split(" ")[0]}</span>
              </button>
              {userMenuOpen && (
                <div className="user-menu-panel">
                  <span className="user-menu-email" data-no-translate="true">
                    {user.email}
                  </span>
                  <a href="/mi-cuenta">Mi cuenta</a>
                  <a href="/mi-cuenta?nueva=1">Publicar una propiedad</a>
                  {user.role === "admin" && (
                    <a href="/admin">
                      <ShieldCheck size={15} /> Administración
                    </a>
                  )}
                  <button onClick={signOut}>
                    <LogOut size={15} /> Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          )}
          <LanguageSelector />
        </header>,
      )}
      {children}
      {L(
        <footer id="contacto">
          <div>
            <a className="brand" href="/">
              <BrandName />
            </a>
            <p>Tu portal de oportunidades</p>
          </div>
          <div>
            <strong>Contacto</strong>
            <button onClick={() => openModal("contact")}>Canales de contacto</button>
            <a href="/pedidos">Hacer una consulta</a>
            <a href="/mi-cuenta?nueva=1">Publicar una propiedad</a>
            <a href="/pedidos">Pedidos Exclusivos</a>
            <a href="/nosotros">Sobre Nosotros</a>
          </div>
          <div>
            <strong>Legales</strong>
            <a href="/terminos">Términos y condiciones</a>
            <a href="/privacidad">Política de privacidad</a>
            <a href="/publicidad">Reglas para anunciantes</a>
          </div>
          <div className="footer-bottom">
            © {new Date().getFullYear()} TERRAGLOBAL{" "}
            <span>Fotografías de provincias: Wikimedia Commons · Portada: Unsplash</span>
          </div>
        </footer>,
      )}
      <FaqAssistant />
      <dialog
        ref={dialog}
        onCancel={() => openModal("")}
        onClose={() => openModal("")}
        onClick={(e) => {
          if (e.target === dialog.current) openModal("");
        }}
      >
        {L(
          <div>
            <button className="close" aria-label="Cerrar" onClick={() => openModal("")}>
              <X />
            </button>
            {modal === "searchinfo" ? (
              <>
                <h2>Cómo funciona la búsqueda</h2>
                <p>
                  Primero ves las publicaciones aprobadas en TERRAGLOBAL. En «Fuentes externas» encontrás portales
                  reconocidos de cada país con enlace a la publicación original.
                </p>
                <p>
                  Los resultados externos no garantizan disponibilidad, precios ni fechas de cierre. Esos datos deben
                  confirmarse en cada publicación.
                </p>
              </>
            ) : modal === "contact" ? (
              <>
                <h2>Contacto</h2>
                {content.email || content.whatsapp ? (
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
                  </div>
                ) : (
                  <p>Pronto vas a encontrar acá el WhatsApp y el email comercial de TERRAGLOBAL.</p>
                )}
                <a className="primary button-link" href="/pedidos" onClick={() => openModal("")}>
                  Hacer una consulta
                </a>
              </>
            ) : modal ? (
              <>
                <h2>{modal}</h2>
                <p>
                  {modal === "Renta Única"
                    ? "Inversiones cuyo retorno previsto se produce al finalizar el proyecto."
                    : modal === "Renta Mensual"
                      ? "Propiedades orientadas a ingresos por alquiler. Los ingresos dependen de la ocupación, los gastos y las condiciones del mercado."
                      : "Explorá propiedades en venta y subastas publicadas en TERRAGLOBAL y en portales de cada país."}
                </p>
                <button
                  className="primary"
                  onClick={() => {
                    openModal("");
                    window.location.href = "/propiedades";
                  }}
                >
                  Ver Propiedades
                </button>
              </>
            ) : null}
            {message && (
              <p className="form-message" role="status">
                {message}
              </p>
            )}
          </div>,
        )}
      </dialog>
    </>
  );
}
