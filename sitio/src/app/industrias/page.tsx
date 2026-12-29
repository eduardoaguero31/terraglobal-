import type { Metadata } from "next";
import { siteOpenGraph } from "@/lib/seo";
import ListingPage from "@/components/ListingPage";
import SocialImage from "@/components/SocialImage";
import { propertiesOfSection } from "@/lib/properties";

const description = "Naves, galpones, plantas y parques industriales en venta o alquiler en la Argentina.";

export const metadata: Metadata = {
  title: "Industrias",
  description,
  alternates: { canonical: "/industrias" },
  openGraph: { title: "Industrias | TERRAGLOBAL", description, ...siteOpenGraph },
};

export default function IndustriasPage() {
  return (
    <>
      <SocialImage />
      <ListingPage section="industrias" initial={propertiesOfSection("industrias")} />
    </>
  );
}
