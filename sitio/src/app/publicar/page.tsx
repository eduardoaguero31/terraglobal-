import type { Metadata } from "next";
import { siteOpenGraph } from "@/lib/seo";
import CommercialPage from "@/components/CommercialPage";
import SocialImage from "@/components/SocialImage";

const description = "Publicá una propiedad o tu marca en TERRAGLOBAL. Cotización en pesos argentinos.";

export const metadata: Metadata = {
  title: "Publicar",
  description,
  alternates: { canonical: "/publicar" },
  openGraph: { title: "Publicar | TERRAGLOBAL", description, ...siteOpenGraph },
};

export default function Page() {
  return (
    <main className="page-main">
      <SocialImage />
      <CommercialPage />
    </main>
  );
}
