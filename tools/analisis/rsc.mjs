// Extrae el payload RSC (self.__next_f) de una página exportada y lo imprime legible.
// Uso: node rsc.mjs <ruta-relativa-en-referencia> [desde-texto] [largo]
import fs from "node:fs";
import path from "node:path";

const [rel = "", from = "", len = "6000"] = process.argv.slice(2);
const file = path.resolve("../../referencia/public_html", rel, "index.html");
const html = fs.readFileSync(file, "utf8");
let payload = "";
for (const m of html.matchAll(/self\.__next_f\.push\(\[1,(".*?")\]\)<\/script>/gs)) {
  payload += JSON.parse(m[1]);
}
const start = from ? Math.max(0, payload.indexOf(from)) : 0;
process.stdout.write(payload.slice(start, start + Number(len)) + "\n");
fs.writeFileSync(path.resolve("rsc-" + (rel.replace(/[\\/]/g, "_") || "inicio") + ".txt"), payload);
