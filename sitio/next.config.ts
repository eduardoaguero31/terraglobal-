import type { NextConfig } from "next";

// Exportación estática: `npm run build` genera la carpeta `out/`,
// que se sube tal cual a public_html en Hostinger.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
