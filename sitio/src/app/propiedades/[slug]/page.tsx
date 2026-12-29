import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { provinceName } from "@/lib/provinces";
import { seedProperties } from "@/lib/properties";
import PropertyDetail from "@/components/PropertyDetail";
import SocialImage from "@/components/SocialImage";

export const dynamicParams = false;

export function generateStaticParams() {
  return seedProperties.map((p) => ({ slug: p.slug }));
}

const findProperty = (slug: string) => seedProperties.find((p) => p.slug === slug);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = findProperty(slug);
  if (!p) return {};
  return {
    title: `${p.title} · ${p.locality}, ${provinceName(p.province)}`,
    description: p.description,
    alternates: { canonical: "/propiedades/" + slug },
    openGraph: { title: p.title, description: p.description },
    twitter: { card: "summary_large_image", title: p.title, description: p.description },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = findProperty(slug);
  if (!p) notFound();
  const similar = seedProperties.filter((s) => s.province === p.province && s.id !== p.id);
  return (
    <>
      <SocialImage src={p.images[0]?.url} />
      <PropertyDetail p={p} similar={similar} />
    </>
  );
}
