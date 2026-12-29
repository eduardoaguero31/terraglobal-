"use client";

import { UserRoundPlus } from "lucide-react";
import { useT } from "@/lib/site";
import ServiceDirectory from "@/components/ServiceDirectory";
import LocalDirectory from "@/components/LocalDirectory";

/** Página /profesionales: servicios agro, aviso para profesionales y guía local. */
export default function ProfessionalsPage() {
  const { L } = useT();
  return (
    <main id="profesionales-page" className="page-main">
      {L(
        <div className="page-head">
          <h1>Profesionales</h1>
          <p>
            Profesionales que ejercen en cada provincia: agrimensura, drones y servicios agro, abogados, escribanos y
            contadores.
          </p>
        </div>,
      )}
      <section className="section pro-section">
        <ServiceDirectory />
        {L(
          <div className="pro-join">
            <UserRoundPlus />
            <div>
              <strong>¿Sos profesional?</strong>
              <p>Muy pronto vas a poder anotarte en TERRAGLOBAL y aparecer en la provincia donde ejercés.</p>
            </div>
          </div>,
        )}
      </section>
      <LocalDirectory initialProvince="Buenos Aires" initialLocality="" />
    </main>
  );
}
