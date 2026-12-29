import type { Metadata } from "next";
import { siteOpenGraph } from "@/lib/seo";
import ListingPage from "@/components/ListingPage";
import SocialImage from "@/components/SocialImage";
import { propertiesOfSection } from "@/lib/properties";

const description = "Casas, departamentos, terrenos y locales en venta o alquiler en toda la Argentina.";

export const metadata: Metadata = {
  title: "Propiedades",
  description,
  alternates: { canonical: "/propiedades" },
  openGraph: { title: "Propiedades | TERRAGLOBAL", description, ...siteOpenGraph },
};

export default function PropiedadesPage() {
  return (
    <>
      <SocialImage />
      <ListingPage section="propiedades" initial={propertiesOfSection("propiedades")} />
    </>
  );
}
