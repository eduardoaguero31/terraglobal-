"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { KeyRound } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useT } from "@/lib/site";

function Reset() {
  const token = useSearchParams().get("token") || "";
  const { L } = useT();
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (data.password !== data.password2) {
      setMessage("Las contraseñas no coinciden.");
      return;
    }
    setSaving(true);
    const { error } = await authClient.resetPassword({ newPassword: data.password, token });
    setSaving(false);
    if (error) {
      setMessage("El enlace venció o no es válido. Pedí uno nuevo.");
      return;
    }
    setDone(true);
    setMessage("Contraseña actualizada. Ya podés ingresar.");
  }

  return L(
    <main className="access-screen">
      <section className="access-card">
        <KeyRound size={36} />
        <h1>Elegí una nueva contraseña</h1>
        {token ? (
          done ? null : (
            <form onSubmit={submit} className="auth-form">
              <label>
                Nueva contraseña
                <input name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" />
              </label>
              <label>
                Repetir contraseña
                <input name="password2" type="password" required minLength={8} maxLength={128} autoComplete="new-password" />
              </label>
              <button className="primary" disabled={saving}>
                {saving ? "Guardando…" : "Guardar contraseña"}
              </button>
            </form>
          )
        ) : (
          <p>El enlace no es válido. Pedí uno nuevo desde «Olvidé mi contraseña».</p>
        )}
        {message && <p className="form-message">{message}</p>}
        <a href="/ingresar">Ir a ingresar</a>
      </section>
    </main>,
  );
}

/** Página /restablecer: nueva contraseña a partir del enlace recibido por email. */
export default function ResetPasswordPage() {
  return (
    <Suspense>
      <Reset />
    </Suspense>
  );
}
