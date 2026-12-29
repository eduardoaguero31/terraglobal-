# TERRAGLOBAL

Portal de oportunidades de Argentina: propiedades, desarrollos inmobiliarios, subastas, industrias, servicios, turismo y profesionales, organizados por provincia.

El sitio está hecho con **Next.js 16** (React 19) y se publica como **sitio estático** en Hostinger (`public_html`). Hoy funciona en **modo demostración**: no tiene servidor ni base de datos. El archivo `sitio/public/demo-shim.js` simula la API, y lo que carga cada visitante queda guardado solo en su navegador (`localStorage`).

## Estructura

| Carpeta | Qué tiene |
|---|---|
| `sitio/` | El código fuente del sitio (Next.js). |
| `sitio/src/app/` | Las páginas (inicio, provincias, propiedades, subastas, admin, etc.). |
| `sitio/src/components/search/` | Los buscadores de cada pestaña de provincia. |
| `sitio/src/lib/catalog.ts` | Todas las listas de opciones de los buscadores (tipos de propiedad, rubros, profesiones…). |
| `sitio/src/lib/directory-data.ts` | Fichas de ejemplo de industrias, servicios, turismo, profesionales y desarrollos. |
| `sitio/src/data/` | Datos de cada provincia y publicaciones de ejemplo (`seed.json`). |
| `sitio/public/` | Imágenes, mapas de provincias (`geo/`), `demo-shim.js` y `.htaccess`. |
| `tools/` | Scripts de apoyo: servidor local (`serve.ps1`) y los scripts usados para reconstruir el código. |

## Trabajar en el sitio

Requisito: [Node.js](https://nodejs.org) 20 o superior.

```powershell
cd sitio
npm install
npm run dev
```

El sitio queda en http://localhost:3000.

## Publicar en Hostinger

```powershell
cd sitio
npm run build
```

La compilación genera la carpeta `sitio/out/`. Su contenido completo (incluido el archivo oculto `.htaccess`) reemplaza lo que hay en `public_html` en Hostinger.

## Historia

El código fuente original se perdió. En diciembre de 2026 se reconstruyó a partir del sitio compilado que estaba publicado en Hostinger y se comparó página por página con el original. Después se aplicaron las correcciones del cliente del 19/12/2026: los 7 buscadores de las pestañas de provincia y la pestaña nueva de Desarrollos Inmobiliarios.

## Pendiente

- Traducir al inglés y al portugués los textos nuevos de los buscadores.
- Reemplazar las fichas de ejemplo (marcadas «Ejemplo») por datos reales.
- Para guardar datos de verdad (subastas enviadas, consultas, publicaciones) hace falta un servidor con base de datos.
