// Uso: node props.mjs <rsc-archivo.txt> [salida.json]
// Lista los props de los componentes cliente ("$L..") del payload RSC de una página.
import fs from "node:fs";
const [file, out] = process.argv.slice(2);
const found = [];
const walk = (n) => {
  if (Array.isArray(n)) {
    if (n[0] === "$" && typeof n[1] === "string" && n[1].startsWith("$L") && n[3] && typeof n[3] === "object") {
      const keys = Object.keys(n[3]).filter((k) => k !== "children");
      if (keys.length) found.push({ ref: n[1], props: n[3] });
    }
    n.forEach(walk);
  } else if (n && typeof n === "object") Object.values(n).forEach(walk);
};
for (const line of fs.readFileSync(file, "utf8").split("\n")) {
  const m = line.match(/^([0-9a-f]+):(\[.*)$/s);
  if (!m) continue;
  try {
    walk(JSON.parse(m[2]));
  } catch {}
}
const skip = new Set(["parallelRouterKey", "name", "rel", "href", "src"]);
const useful = found.filter((f) => !Object.keys(f.props).some((k) => skip.has(k)));
if (out) fs.writeFileSync(out, JSON.stringify(useful.map((f) => f.props), null, 1));
for (const f of useful) console.log(f.ref, JSON.stringify(f.props).slice(0, 400));
