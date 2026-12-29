/**
 * Imagen para redes sociales con ruta relativa, como en el sitio original (no hay dominio fijo,
 * así que no se usa metadataBase). React 19 lleva estas etiquetas al <head>.
 */
export default function SocialImage({ src = "/img/hero.webp" }: { src?: string }) {
  return (
    <>
      <meta property="og:image" content={src} />
      <meta name="twitter:image" content={src} />
    </>
  );
}
