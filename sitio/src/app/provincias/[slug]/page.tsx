import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { provinceImage, provinces } from "@/lib/provinces";
import { propertiesOfProvince } from "@/lib/properties";
import type { ProvinceData } from "@/lib/province-data";
import ProvincePage from "@/components/province/ProvincePage";
import SocialImage from "@/components/SocialImage";

export const dynamicParams = false;

export function generateStaticParams() {
  return provinces.map((p) => ({ slug: p.slug }));
}

const findProvince = (slug: string) => provinces.find((p) => p.slug === slug);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const province = findProvince(slug);
  if (!province) return {};
  const title = `Propiedades, subastas, industrias y profesionales en ${province.name}`;
  const description = `Propiedades, subastas e industrias en ${province.name}. Profesionales que ejercen en la provincia e información local para invertir con seguridad.`;
  return {
    title,
    description,
    alternates: { canonical: "/provincias/" + slug },
    openGraph: { title: title + " | TERRAGLOBAL", description },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const province = findProvince(slug);
  if (!province) notFound();
  const data: ProvinceData = (await import(`@/data/provincias/${slug}.json`)).default;
  return (
    <>
      <SocialImage src={provinceImage(province)} />
      <ProvincePage province={province} initial={propertiesOfProvince(slug)} data={data} />
    </>
  );
}
