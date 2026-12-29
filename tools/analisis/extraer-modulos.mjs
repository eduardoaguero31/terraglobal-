// Separa cada módulo de los chunks legibles en un archivo propio (modulos/<id>.js)
// y extrae el diccionario de traducciones a traducciones.json.
import fs from "node:fs";
import path from "node:path";

const dir = path.resolve("legible");
const out = path.resolve("modulos");
fs.mkdirSync(out, { recursive: true });
const index = {};

for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".js"))) {
  const text = fs.readFileSync(path.join(dir, file), "utf8");
  const lines = text.split("\n");
  // Los módulos empiezan con una línea "  <id>," seguida de "  (a) => {" o "  function".
  const starts = [];
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^  (\d{2,6}),$/);
    if (m) starts.push({ id: m[1], line: i });
  }
  starts.forEach((s, k) => {
    const end = k + 1 < starts.length ? starts[k + 1].line : lines.length;
    const body = lines.slice(s.line + 1, end).join("\n");
    const target = path.join(out, `${s.id}.js`);
    if (!fs.existsSync(target)) fs.writeFileSync(target, body);
    (index[s.id] ||= []).push(file);
  });
}

fs.writeFileSync(path.join(out, "_indice.json"), JSON.stringify(index, null, 1));

// Diccionario de traducciones (módulo 30634)
const t = fs.readFileSync(path.join(out, "30634.js"), "utf8");
const m = t.match(/'(\{"es":[\s\S]*\})'/);
if (m) {
  const json = JSON.parse(m[1].replace(/\\'/g, "'"));
  fs.writeFileSync("traducciones.json", JSON.stringify(json, null, 1));
  console.log("traducciones:", Object.keys(json).map((k) => `${k}=${Object.keys(json[k]).length}`).join(" "));
}
for (const [id, files] of Object.entries(index)) {
  const size = fs.statSync(path.join(out, `${id}.js`)).size;
  console.log(id.padStart(6), String(size).padStart(7), files.join(","));
}
