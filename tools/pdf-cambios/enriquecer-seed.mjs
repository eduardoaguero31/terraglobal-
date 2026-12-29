// Agrega a las publicaciones de ejemplo los datos nuevos que usan los buscadores
// (barrio, condiciones, comodidades, datos rurales, datos de la subasta) y crea
// el PDF de ejemplo que se usa como documento descargable.
// Uso: node tools/pdf-cambios/enriquecer-seed.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../sitio");
const file = path.join(root, "src/data/seed.json");
const seed = JSON.parse(readFileSync(file, "utf8"));

const extra = {
  "terreno-en-villa-carlos-paz-con-vista-al-lago-1da463": {
    barrio: "Villa del Lago",
    conditions: ["financiacion"],
    legal: "escritura",
  },
  "oficinas-corporativas-en-puerto-madero-2e497e": {
    kind: "oficina",
    barrio: "Dique 4",
    garages: 3,
    amenities: ["seguridad"],
    age: "usado",
    legal: "escritura",
  },
  "finca-con-vinedos-en-lujan-de-cuyo-60e57b": {
    kind: "campo-agricola",
    barrio: "Agrelo",
    soil: ["agricola"],
    infrastructure: ["casco", "galpones", "trifasica"],
    water: ["napa", "ruta"],
    conditions: ["permuta"],
    legal: "escritura",
  },
  "departamento-2-ambientes-en-palermo-c662f3": {
    barrio: "Palermo Soho",
    bedrooms: 1,
    amenities: ["balcon"],
    age: "usado",
  },
  "campo-agricola-de-120-ha-en-villa-mercedes-b3d760": {
    kind: "campo-agricola",
    soil: ["agricola", "mixto"],
    infrastructure: ["alambrados", "molinos", "galpones"],
    water: ["napa", "ruta"],
    conditions: ["financiacion"],
    legal: "escritura",
  },
  "casa-con-parque-en-resistencia-b8a75f": {
    barrio: "Villa Centenario",
    bedrooms: 3,
    garages: 1,
    amenities: ["jardin", "parrilla"],
    age: "usado",
    legal: "escritura",
    // Fecha futura para que la subasta de ejemplo figure como "Próxima a iniciar".
    auctionDate: "2027-02-10T15:00:00.000Z",
    auctionEnd: "2027-02-10T16:00:00.000Z",
    auctionCategory: "inmuebles-urbanos",
    executionType: "judicial",
    baseMode: "con-base",
    auctionPlace: null,
    organizerLicense: "Matrícula de ejemplo N° 0000",
    organizerCollege: "Colegio de Martilleros (dato de ejemplo)",
    documents: [
      { id: "doc-edicto", name: "Edicto judicial (ejemplo).pdf", url: "/demo/documento-ejemplo.pdf", kind: "edicto" },
      { id: "doc-pliego", name: "Pliego de bases y condiciones (ejemplo).pdf", url: "/demo/documento-ejemplo.pdf", kind: "pliego" },
      { id: "doc-dominio", name: "Informe de dominio (ejemplo).pdf", url: "/demo/documento-ejemplo.pdf", kind: "dominio" },
    ],
  },
};

for (const p of seed.properties) Object.assign(p, extra[p.slug] || {});
writeFileSync(file, JSON.stringify(seed));
console.log("seed.json actualizado:", seed.properties.length, "publicaciones");

// PDF de una página con texto, armado a mano (sin dependencias).
function pdf(lines) {
  const esc = (s) => s.replace(/[\\()]/g, (c) => "\\" + c);
  const text = lines.map((l, i) => `BT /F1 ${i === 0 ? 20 : 12} Tf 72 ${720 - i * 28} Td (${esc(l)}) Tj ET`).join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    `<< /Length ${Buffer.byteLength(text, "latin1")} >>\nstream\n${text}\nendstream`,
  ];
  let out = "%PDF-1.4\n";
  const offsets = [];
  objects.forEach((body, i) => {
    offsets.push(Buffer.byteLength(out, "latin1"));
    out += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xref = Buffer.byteLength(out, "latin1");
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  out += offsets.map((n) => String(n).padStart(10, "0") + " 00000 n \n").join("");
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(out, "latin1");
}

mkdirSync(path.join(root, "public/demo"), { recursive: true });
writeFileSync(
  path.join(root, "public/demo/documento-ejemplo.pdf"),
  pdf([
    "TERRAGLOBAL - Documento de ejemplo",
    "Este archivo es solo una muestra de la demostracion.",
    "En la version real, aca se descarga el documento que carga",
    "el organizador o la desarrolladora (edicto, pliego, informe",
    "de dominio, brochure o planos).",
  ]),
);
console.log("PDF de ejemplo creado en public/demo/documento-ejemplo.pdf");
