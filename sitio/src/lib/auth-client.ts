// Cliente de autenticación. Usa los mismos endpoints que Better Auth
// (/api/auth/...). En el sitio estático los responde public/demo-shim.js.

type AuthResult = { data?: unknown; error?: { message: string; status?: number; code?: string } };

async function post(path: string, body: unknown): Promise<AuthResult> {
  try {
    const res = await fetch("/api/auth" + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body ?? {}),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok)
      return { error: { message: data?.message || data?.error || "Error", status: res.status, code: data?.code } };
    return { data };
  } catch {
    return { error: { message: "No se pudo conectar." } };
  }
}

export const authClient = {
  signIn: {
    email: (body: { email: string; password: string; callbackURL?: string }) => post("/sign-in/email", body),
    social: async (body: { provider: string; callbackURL?: string }) => {
      const r = await post("/sign-in/social", body);
      const url = (r.data as { url?: string } | undefined)?.url;
      if (url) window.location.assign(url);
      return r;
    },
  },
  signUp: {
    email: (body: { email: string; password: string; name: string; callbackURL?: string }) =>
      post("/sign-up/email", body),
  },
  signOut: () => post("/sign-out", {}),
  requestPasswordReset: (body: { email: string; redirectTo?: string }) => post("/request-password-reset", body),
  resetPassword: (body: { newPassword: string; token: string }) => post("/reset-password", body),
  changePassword: (body: { currentPassword: string; newPassword: string; revokeOtherSessions?: boolean }) =>
    post("/change-password", body),
  sendVerificationEmail: (body: { email: string; callbackURL?: string }) => post("/send-verification-email", body),
};
