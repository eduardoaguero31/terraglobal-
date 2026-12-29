import type { Metadata } from "next";
import { siteOpenGraph } from "@/lib/seo";
import LegalPage, { type LegalContent } from "@/components/LegalPage";
import SocialImage from "@/components/SocialImage";
import content from "@/data/legal/publicidad.json";

export const metadata: Metadata = {
  title: "Reglas para anunciantes",
  openGraph: { title: "Reglas para anunciantes | TERRAGLOBAL", ...siteOpenGraph },
};

export default function Page() {
  return (
    <>
      <SocialImage />
      <LegalPage {...(content as LegalContent)} />
    </>
  );
}
