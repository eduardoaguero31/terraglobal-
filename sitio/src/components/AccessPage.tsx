"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useSite, useT } from "@/lib/site";
import { safeReturnPath } from "@/lib/paths";

type Mode = "login" | "signup" | "forgot";

function Access() {
  const params = useSearchParams();
  const back = safeReturnPath(params.get("volver"));
  const { session, refreshSession } = useSite();
  const { L, t } = useT();
  const [mode, setMode] = useState<Mode>(params.get("modo") === "registro" ? "signup" : "login");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [ok, setOk] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    setMessage("");
    setOk(false);
    try {
      if (mode === "login") {
        const { error } = await authClient.signIn.email({ email: data.email, password: data.password });
        if (error) {
          setMessage(
            error.status === 403
              ? "Tenés que confirmar tu email. Revisá tu casilla (y la carpeta de spam)."
              : "Email o contraseña incorrectos.",
          );
          return;
        }
        await refreshSession();
        window.location.assign(back);
      } else if (mode === "signup") {
        if (data.password !== data.password2) {
          setMessage("Las contraseñas no coinciden.");
          return;
        }
        const { error } = await authClient.signUp.email({
          name: data.name,
          email: data.email,
          password: data.password,
          callbackURL: back,
        });
        if (error) {
          setMessage(
            error.code === "USER_ALREADY_EXISTS" || error.status === 422
              ? "Ya existe una cuenta con ese email. Probá ingresar."
              : error.message || "No se pudo crear la cuenta.",
          );
          return;
        }
        if (session?.emailVerification) {
          setOk(true);
          setMessage("¡Listo! Te enviamos un email para confirmar tu cuenta.");
        } else {
          await refreshSession();
          window.location.assign(back);
        }
      } else {
        await authClient.requestPasswordReset({ email: data.email, redirectTo: "/restablecer" });
        setOk(true);
        setMessage("Si el email está registrado, vas a recibir un enlace para elegir una nueva contraseña.");
      }
    } catch {
      setMessage("No se pudo conectar. Intentá nuevamente.");
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setBusy(true);
    await authClient.signIn.social({ provider: "google", callbackURL: back });
  }

  useEffect(() => {
    if (session?.user) window.location.replace(back);
  }, [session, back]);

  return L(
    <main className="access-screen">
      <section className="access-card">
        <ShieldCheck size={36} />
        <h1>{mode === "signup" ? "Crear cuenta" : mode === "forgot" ? "Recuperar contraseña" : "Ingresar"}</h1>
        <p>
          {mode === "signup"
            ? "Creá tu cuenta gratis para publicar propiedades, guardar pedidos y solicitar cotizaciones."
            : mode === "forgot"
              ? "Escribí tu email y te enviamos un enlace para elegir una nueva contraseña."
              : "Ingresá para publicar, seguir tus pedidos y gestionar tu cuenta."}
        </p>
        {session?.google && mode !== "forgot" && (
          <>
            <button type="button" className="google-button" onClick={google} disabled={busy}>
              <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                <path
                  fill="#FFC107"
                  d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
                />
                <path
                  fill="#FF3D00"
                  d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
                />
                <path
                  fill="#4CAF50"
                  d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
                />
                <path
                  fill="#1976D2"
                  d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
                />
              </svg>
              Continuar con Google
            </button>
            <div className="divider">
              <span>o con tu email</span>
            </div>
          </>
        )}
        <form onSubmit={submit} className="auth-form">
          {mode === "signup" && (
            <label>
              Nombre y apellido
              <input name="name" required maxLength={100} autoComplete="name" />
            </label>
          )}
          <label>
            Email
            <input name="email" type="email" required maxLength={191} autoComplete="email" />
          </label>
          {mode !== "forgot" && (
            <label>
              Contraseña
              <input
                name="password"
                type="password"
                required
                minLength={8}
                maxLength={128}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
              />
            </label>
          )}
          {mode === "signup" && (
            <>
              <label>
                Repetir contraseña
                <input name="password2" type="password" required minLength={8} maxLength={128} autoComplete="new-password" />
              </label>
              <label className="check">
                <input type="checkbox" required /> Acepto los{" "}
                <a href="/terminos" target="_blank">
                  términos y condiciones
                </a>{" "}
                y la{" "}
                <a href="/privacidad" target="_blank">
                  política de privacidad
                </a>
                .
              </label>
            </>
          )}
          <button className="primary" disabled={busy}>
            {busy ? "Un momento…" : mode === "signup" ? "Crear cuenta" : mode === "forgot" ? "Enviar enlace" : "Ingresar"}
          </button>
        </form>
        {message && (
          <p role="status" className={"form-message " + (ok ? "ok" : "error")}>
            {message}
          </p>
        )}
        <div className="auth-links">
          {mode !== "login" && (
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setMessage("");
              }}
            >
              Ya tengo cuenta: ingresar
            </button>
          )}
          {mode !== "signup" && (
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setMessage("");
              }}
            >
              ¿No tenés cuenta? Creala gratis
            </button>
          )}
          {mode === "login" && (
            <button
              type="button"
              onClick={() => {
                setMode("forgot");
                setMessage("");
              }}
            >
              Olvidé mi contraseña
            </button>
          )}
        </div>
        <p className="fine-print">{t("Los permisos de administración se asignan por separado.")}</p>
      </section>
    </main>,
  );
}

/** Página /ingresar: ingreso, registro y recuperación de contraseña. */
export default function AccessPage() {
  return (
    <Suspense>
      <Access />
    </Suspense>
  );
}
