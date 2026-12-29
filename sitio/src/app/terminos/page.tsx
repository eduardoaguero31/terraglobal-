import type { Metadata } from "next";
import { siteOpenGraph } from "@/lib/seo";
import LegalPage, { type LegalContent } from "@/components/LegalPage";
import SocialImage from "@/components/SocialImage";
import content from "@/data/legal/terminos.json";

export const metadata: Metadata = {
  title: "Términos y condiciones",
  openGraph: { title: "Términos y condiciones | TERRAGLOBAL", ...siteOpenGraph },
};

export default function Page() {
  return (
    <>
      <SocialImage />
      <LegalPage {...(content as LegalContent)} />
    </>
  );
}
