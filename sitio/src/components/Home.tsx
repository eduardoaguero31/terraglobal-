"use client";

import ProvinceGrid from "@/components/ProvinceGrid";
import { useT } from "@/lib/site";

/** Portada: título principal y grilla de provincias. */
export default function Home() {
  const { L } = useT();
  return L(
    <main id="inicio">
      <section className="hero">
        <div className="hero-inner">
          <h1 className="hero-title">Tu portal de oportunidades</h1>
        </div>
      </section>
      <ProvinceGrid title="Explorá por provincia" hideIntro />
    </main>,
  );
}
