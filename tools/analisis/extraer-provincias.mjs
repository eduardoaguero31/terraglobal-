// Extrae los props de ProvincePage (datos de cada provincia) del payload RSC
// de las páginas exportadas y los guarda en sitio/src/data/provincias/<slug>.json.
import fs from "node:fs";
import path from "node:path";

const base = path.resolve("../../referencia/public_html/provincias");
const outDir = path.resolve("../../sitio/src/data/provincias");
fs.mkdirSync(outDir, { recursive: true });

function payloadOf(file) {
  const html = fs.readFileSync(file, "utf8");
  let p = "";
  for (const m of html.matchAll(/self\.__next_f\.push\(\[1,(".*?")\]\)<\/script>/gs)) p += JSON.parse(m[1]);
  return p;
}

// Busca recursivamente un elemento ["$","$Lxx",null,{province,...}]
function findProps(node) {
  if (Array.isArray(node)) {
    if (node[0] === "$" && node[3] && typeof node[3] === "object" && node[3].province && node[3].data) return node[3];
    for (const c of node) {
      const r = findProps(c);
      if (r) return r;
    }
  } else if (node && typeof node === "object") {
    for (const v of Object.values(node)) {
      const r = findProps(v);
      if (r) return r;
    }
  }
  return null;
}

const refs = new Set();
for (const slug of fs.readdirSync(base)) {
  const file = path.join(base, slug, "index.html");
  if (!fs.existsSync(file)) continue;
  const lines = payloadOf(file).split("\n");
  let props = null;
  for (const line of lines) {
    const m = line.match(/^([0-9a-f]+):(\[.*)$/s);
    if (!m) continue;
    try {
      props = findProps(JSON.parse(m[2]));
    } catch {}
    if (props) break;
  }
  if (!props) {
    console.log("SIN DATOS:", slug);
    continue;
  }
  JSON.stringify(props).replace(/"\$[A-Za-z@]\w*"/g, (r) => (refs.add(r), r));
  fs.writeFileSync(path.join(outDir, slug + ".json"), JSON.stringify({ initial: props.initial, data: props.data }, null, 1));
  console.log(slug.padEnd(22), "data keys:", Object.keys(props.data).join(","), "| initial:", props.initial?.length);
}
console.log("referencias RSC sin resolver:", [...refs].join(" ") || "ninguna");
