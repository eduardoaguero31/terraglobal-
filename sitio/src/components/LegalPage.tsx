"use client";

import { useT } from "@/lib/site";

export type LegalContent = { title: string; updated: string; sections: [string, string[]][] };

/** Páginas legales: términos, privacidad y reglas para anunciantes. */
export default function LegalPage({ title, updated, sections }: LegalContent) {
  const { L } = useT();
  return L(
    <main className="legal">
      <h1>{title}</h1>
      <p className="fine-print">Última actualización: {updated}</p>
      {sections.map(([heading, paragraphs]) => (
        <section key={heading}>
          <h2>{heading}</h2>
          {paragraphs.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
        </section>
      ))}
    </main>,
  );
}
