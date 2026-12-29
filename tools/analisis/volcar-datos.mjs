// Convierte un módulo de datos (`a.exports = [...]`) en un JSON para el proyecto nuevo.
// Uso: node volcar-datos.mjs <id-modulo> <nombre-archivo-sin-extension>
import fs from "node:fs";
import path from "node:path";

const [id, name] = process.argv.slice(2);
const src = fs.readFileSync(path.resolve("modulos", id + ".js"), "utf8").trim().replace(/,\s*$/, "");
const fn = new Function("return (" + src + ")")();
const mod = { exports: {} };
fn(null, mod, null);
const out = path.resolve("../../sitio/src/data", name + ".json");
fs.writeFileSync(out, JSON.stringify(mod.exports, null, 2) + "\n");
console.log(out, Array.isArray(mod.exports) ? mod.exports.length + " items" : Object.keys(mod.exports).length + " keys");
