// Pegar en la consola (o javascript_tool) de cada sitio: devuelve hash y largo del <main> de cada ruta.
// Uso: await compararRutas(["/nosotros/", "/pedidos/"])
window.compararRutas = async function (routes, wait = 2500) {
  const out = {};
  for (const r of routes) {
    const f = document.createElement("iframe");
    f.style.cssText = "position:fixed;left:-3000px;width:1280px;height:800px";
    f.src = r;
    document.body.appendChild(f);
    await new Promise((ok) => (f.onload = ok));
    await new Promise((ok) => setTimeout(ok, wait));
    const main = f.contentDocument.querySelector("main") || f.contentDocument.querySelector(".admin-panel");
    if (!main) {
      out[r] = "sin main";
      f.remove();
      continue;
    }
    const c = main.cloneNode(true);
    c.querySelectorAll("svg").forEach((s) => s.replaceWith(document.createElementNS("http://www.w3.org/2000/svg", "svg")));
    c.querySelectorAll(".province-map,.location-picker-map").forEach((m) => (m.innerHTML = ""));
    c.querySelectorAll("[style]").forEach((e) => e.removeAttribute("style"));
    c.querySelectorAll("[tabindex]").forEach((e) => e.removeAttribute("tabindex"));
    let h = c.outerHTML
      .split(location.origin).join("O")
      .split(encodeURIComponent(location.origin)).join("O")
      .replace(/\s+/g, " ")
      .replace(/> </g, "><");
    let x = 5381;
    for (let i = 0; i < h.length; i++) x = ((x << 5) + x + h.charCodeAt(i)) | 0;
    out[r] = (x >>> 0).toString(16) + " " + h.length;
    window["__html_" + r] = h;
    f.remove();
  }
  return out;
};
