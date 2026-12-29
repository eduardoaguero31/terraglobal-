// Muestra qué "similares" recibe cada página de propiedad del sitio original.
import fs from "node:fs";
const seed = JSON.parse(fs.readFileSync("../../sitio/src/data/seed.json", "utf8"));
for (const f of fs.readdirSync(".").filter((f) => f.startsWith("rsc-propiedades_"))) {
  const lines = fs.readFileSync(f, "utf8").split("\n");
  const line = lines.find((l) => l.includes('{"p":{'));
  const j = JSON.parse(line.slice(line.indexOf(":") + 1));
  const props = j[3];
  const same = JSON.stringify(props.p) === JSON.stringify(seed.properties.find((s) => s.id === props.p.id));
  console.log(props.p.province.padEnd(10), props.p.slug.padEnd(52), "similares:", props.similar.map((s) => s.slug).join(",") || "-", "| igual al seed:", same);
}
