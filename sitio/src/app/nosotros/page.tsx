import type { Metadata } from "next";
import { siteOpenGraph } from "@/lib/seo";
import { AboutPage } from "@/components/InfoPages";
import SocialImage from "@/components/SocialImage";

const description = "Quiénes somos y cómo contactar a TERRAGLOBAL.";

export const metadata: Metadata = {
  title: "Sobre Nosotros",
  description,
  alternates: { canonical: "/nosotros" },
  openGraph: { title: "Sobre Nosotros | TERRAGLOBAL", description, ...siteOpenGraph },
};

export default function Page() {
  return (
    <>
      <SocialImage />
      <AboutPage />
    </>
  );
}
