import type { Metadata } from "next";
import { siteOpenGraph } from "@/lib/seo";
import ProvinceGrid from "@/components/ProvinceGrid";
import LocalDirectory from "@/components/LocalDirectory";
import SocialImage from "@/components/SocialImage";

const description = "Propiedades, subastas y profesionales en las 24 jurisdicciones de Argentina.";

export const metadata: Metadata = {
  title: "Provincias",
  description,
  alternates: { canonical: "/provincias" },
  openGraph: { title: "Provincias | TERRAGLOBAL", description, ...siteOpenGraph },
};

export default function ProvinciasPage() {
  return (
    <main className="page-main">
      <SocialImage />
      <ProvinceGrid asPageTitle />
      <LocalDirectory />
    </main>
  );
}
