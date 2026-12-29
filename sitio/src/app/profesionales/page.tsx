import type { Metadata } from "next";
import { siteOpenGraph } from "@/lib/seo";
import ProfessionalsPage from "@/components/ProfessionalsPage";
import SocialImage from "@/components/SocialImage";

const description =
  "Ingenieros agrimensores, servicios con drone, fumigación, datos agro, abogados, escribanos y contadores en cada provincia argentina.";

export const metadata: Metadata = {
  title: "Profesionales",
  description,
  alternates: { canonical: "/profesionales" },
  openGraph: { title: "Profesionales | TERRAGLOBAL", description, ...siteOpenGraph },
};

export default function Page() {
  return (
    <>
      <SocialImage />
      <ProfessionalsPage />
    </>
  );
}
