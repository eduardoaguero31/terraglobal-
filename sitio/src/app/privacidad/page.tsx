import type { Metadata } from "next";
import { siteOpenGraph } from "@/lib/seo";
import LegalPage, { type LegalContent } from "@/components/LegalPage";
import SocialImage from "@/components/SocialImage";
import content from "@/data/legal/privacidad.json";

export const metadata: Metadata = {
  title: "Política de privacidad",
  openGraph: { title: "Política de privacidad | TERRAGLOBAL", ...siteOpenGraph },
};

export default function Page() {
  return (
    <>
      <SocialImage />
      <LegalPage {...(content as LegalContent)} />
    </>
  );
}
