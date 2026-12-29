"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { translate, translateTree, useLanguage } from "@/lib/i18n";

export type SiteContent = {
  tagline: string;
  intro: string;
  about: string;
  email: string;
  whatsapp: string;
};

export const defaultContent: SiteContent = {
  tagline: "Tu próxima oportunidad. En cualquier lugar.",
  intro: "Tu portal de oportunidades, subastas e inversión en toda la Argentina",
  about:
    "TERRAGLOBAL reúne propiedades, campos y subastas de toda la Argentina en un solo lugar. Combinamos herramientas de búsqueda con asesoramiento personalizado y una red de profesionales de cada zona para acompañarte en cada etapa.",
  email: "",
  whatsapp: "",
};

const contentLimits: Record<keyof SiteContent, number> = {
  tagline: 140,
  intro: 350,
  about: 2500,
  email: 200,
  whatsapp: 16,
};

/** Valida el contenido editable del sitio (lo usa el panel de administración). */
export function isValidContent(value: unknown): value is SiteContent {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const v = value as Record<string, unknown>;
  if (Object.keys(v).some((k) => !(k in contentLimits))) return false;
  for (const [key, max] of Object.entries(contentLimits)) {
    if (typeof v[key] !== "string" || (v[key] as string).length > max) return false;
  }
  return (
    !!String(v.tagline).trim() &&
    !!String(v.intro).trim() &&
    !!String(v.about).trim() &&
    (!v.email || /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(String(v.email))) &&
    (!v.whatsapp || /^\+[1-9]\d{7,14}$/.test(String(v.whatsapp)))
  );
}

export type SessionUser = {
  userId: string;
  email: string;
  displayName: string;
  role: "admin" | "user";
  emailVerified: boolean;
};

export type Session = {
  user: SessionUser | null;
  google: boolean;
  emailVerification: boolean;
};

type SiteContextValue = {
  content: SiteContent;
  setContent: (c: SiteContent) => void;
  session: Session | null;
  refreshSession: () => Promise<void>;
  modal: string;
  openModal: (m: string) => void;
};

const SiteContext = createContext<SiteContextValue>({
  content: defaultContent,
  setContent: () => {},
  session: null,
  refreshSession: async () => {},
  modal: "",
  openModal: () => {},
});

export function SiteProvider({
  initialContent,
  children,
}: {
  initialContent: SiteContent;
  children: React.ReactNode;
}) {
  const [content, setContent] = useState(initialContent);
  const [session, setSession] = useState<Session | null>(null);
  const [modal, openModal] = useState("");

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/session", { cache: "no-store" });
      setSession(await res.json());
    } catch {
      setSession({ user: null, google: false, emailVerification: false });
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  return (
    <SiteContext.Provider value={{ content, setContent, session, refreshSession, modal, openModal }}>
      {children}
    </SiteContext.Provider>
  );
}

/** Traduce todo lo que tenga adentro. */
export function T({ children }: { children: React.ReactNode }) {
  const language = useLanguage();
  return <>{translateTree(children, language)}</>;
}

export const useSite = () => useContext(SiteContext);

export function useT() {
  const language = useLanguage();
  return {
    language,
    L: (node: React.ReactNode) => translateTree(node, language),
    t: (text: string) => translate(text, language),
  };
}
