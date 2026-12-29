import type { Metadata } from "next";
import { siteOpenGraph } from "@/lib/seo";
import { RequestsPage } from "@/components/InfoPages";
import SocialImage from "@/components/SocialImage";

const description = "Contanos qué propiedad buscás y preparamos la búsqueda.";

export const metadata: Metadata = {
  title: "Pedidos Exclusivos",
  description,
  alternates: { canonical: "/pedidos" },
  openGraph: { title: "Pedidos Exclusivos | TERRAGLOBAL", description, ...siteOpenGraph },
};

export default function Page() {
  return (
    <>
      <SocialImage />
      <RequestsPage />
    </>
  );
}
