import type { Metadata } from "next";
import { siteOpenGraph } from "@/lib/seo";
import ListingPage from "@/components/ListingPage";
import SocialImage from "@/components/SocialImage";
import { propertiesOfSection } from "@/lib/properties";

const description = "Subastas privadas y particulares en la Argentina, con el nombre de quien las publica.";

export const metadata: Metadata = {
  title: "Subastas",
  description,
  alternates: { canonical: "/subastas" },
  openGraph: { title: "Subastas | TERRAGLOBAL", description, ...siteOpenGraph },
};

export default function SubastasPage() {
  return (
    <>
      <SocialImage />
      <ListingPage section="subastas" initial={propertiesOfSection("subastas")} />
    </>
  );
}
