/**
 * Listas de opciones de los buscadores de cada provincia
 * (especificación del cliente, PDF del 19/12/2026).
 */

export type Option = { id: string; label: string };
export type OptionGroup = { id: string; label: string; options: Option[] };

const o = (id: string, label: string): Option => ({ id, label });

/* ---------------------------------------------------------------- Propiedades */

export const propertyOperations: Option[] = [
  o("venta", "Venta"),
  o("alquiler", "Alquiler tradicional"),
  o("alquiler-temporal", "Alquiler temporal"),
];

/** Categorías y tipos de propiedad. Los ids "terreno", "comercial", "industria" y "campo" vienen del sitio original. */
export const propertyTypeGroups: (OptionGroup & { scope: "urbano" | "rural" | "otro" })[] = [
  {
    id: "residencial",
    label: "Residencial y urbano",
    scope: "urbano",
    options: [
      o("casa", "Casa"),
      o("departamento", "Departamento"),
      o("ph", "PH"),
      o("terreno", "Lote / Terreno urbano"),
      o("barrio-cerrado", "Barrio cerrado / Country"),
    ],
  },
  {
    id: "comercial",
    label: "Comercial e industrial",
    scope: "urbano",
    options: [
      o("comercial", "Local comercial"),
      o("oficina", "Oficina"),
      o("edificio", "Edificio corporativo"),
      o("industria", "Depósito / Nave industrial"),
      o("parque-industrial", "Parque industrial"),
    ],
  },
  {
    id: "rural",
    label: "Campos y terrenos rurales",
    scope: "rural",
    options: [
      o("campo-agricola", "Campo agrícola"),
      o("campo-ganadero", "Campo ganadero"),
      o("campo-mixto", "Campo mixto"),
      o("campo-forestal", "Campo forestal"),
      o("haras", "Haras"),
      o("chacra", "Chacra / Fraccionamiento"),
      o("isla", "Isla / Delta"),
    ],
  },
  {
    id: "fondos",
    label: "Industria y fondos de comercio",
    scope: "otro",
    options: [
      o("planta-industrial", "Planta industrial"),
      o("complejo-turistico", "Complejo turístico"),
      o("mineria", "Explotación minera / Cantera"),
    ],
  },
];

/** Tipo antiguo "campo" (publicaciones cargadas antes de los tipos rurales detallados). */
export const legacyKinds: Record<string, { label: string; group: string }> = {
  campo: { label: "Campo", group: "rural" },
};

export function kindGroup(kind: string) {
  return (
    propertyTypeGroups.find((g) => g.options.some((t) => t.id === kind)) ??
    propertyTypeGroups.find((g) => g.id === legacyKinds[kind]?.group)
  );
}

/** Los campos y terrenos rurales se miden en hectáreas; el resto, en m². */
export const isRuralKind = (kind: string) => kindGroup(kind)?.scope === "rural";

export const commercialConditions: Option[] = [
  o("credito", "Apto crédito bancario"),
  o("permuta", "Acepta permuta / parte de pago"),
  o("financiacion", "Financiación propia"),
];

export const roomSteps = ["1", "2", "3", "4", "5+"];
export const bedroomSteps = ["1", "2", "3", "4+"];
export const bathSteps = ["1", "2", "3+"];
export const garageSteps = ["1", "2", "3+"];

export const urbanAmenities: Option[] = [
  o("balcon", "Balcón"),
  o("terraza", "Terraza"),
  o("parrilla", "Parrilla"),
  o("piscina", "Piscina"),
  o("seguridad", "Seguridad 24 hs"),
  o("apto-profesional", "Apto profesional"),
  o("jardin", "Jardín / Galería"),
];

export const soilAptitudes: Option[] = [
  o("agricola", "Agrícola"),
  o("ganadero", "Ganadero"),
  o("mixto", "Mixto"),
  o("forestal", "Forestal"),
  o("turismo", "Turismo / Recreación"),
];

export const ruralInfrastructure: Option[] = [
  o("casco", "Casco / Casa principal"),
  o("puesto", "Puesto de personal"),
  o("galpones", "Galpones / Silos"),
  o("trifasica", "Luz trifásica"),
  o("molinos", "Molinos / Tanques"),
  o("alambrados", "Alambrados perimetrales"),
  o("manga", "Manga y cepo"),
];

export const ruralWater: Option[] = [
  o("napa", "Agua de napa / Pozo de caudal"),
  o("costa", "Costa de río / Arroyo / Laguna"),
  o("ruta", "Acceso por ruta pavimentada / Camino consolidado"),
];

export const propertyAges: Option[] = [
  o("a-estrenar", "A estrenar"),
  o("en-pozo", "En pozo / construcción"),
  o("usado", "Usado"),
];

export const legalStatuses: Option[] = [
  o("escritura", "Con escritura inmediata"),
  o("sucesion", "En trámite sucesorio"),
  o("cesion", "Cesión de derechos"),
];

export const propertySorts: Option[] = [
  o("recientes", "Más recientes"),
  o("precio-asc", "Menor precio"),
  o("precio-desc", "Mayor precio"),
  o("superficie", "Mayor superficie"),
];

/* ------------------------------------------------------------------- Subastas */

export const auctionStates: Option[] = [
  o("en-curso", "En curso"),
  o("proximas", "Próximas a iniciar"),
  o("finalizadas", "Finalizadas"),
];

export const auctionCategories: Option[] = [
  o("inmuebles-urbanos", "Inmuebles urbanos"),
  o("campos", "Campos y terrenos"),
  o("maquinaria", "Maquinaria y flota"),
  o("industriales", "Industriales / Fondos de comercio"),
];

export const executionTypes: Option[] = [
  o("judicial", "Judicial"),
  o("extrajudicial", "Extrajudicial / Bancaria"),
  o("privada", "Privada / Corporativa"),
];

export const baseModes: Option[] = [o("con-base", "Con base"), o("sin-base", "Sin base")];

/* ----------------------------------------------------------------- Industrias */

export const industrialSectors: OptionGroup[] = [
  {
    id: "agroindustria",
    label: "Agroindustria y alimentos",
    options: [
      o("lactea", "Láctea"),
      o("frigorifica", "Ganadera / Frigorífica"),
      o("molinera", "Molinera / Cerealera"),
      o("olivicola", "Olivícola"),
      o("frutihorticola", "Frutihortícola"),
      o("bebidas", "Bebidas"),
    ],
  },
  {
    id: "metalmecanica",
    label: "Metalmecánica e industria pesada",
    options: [
      o("metalurgica", "Metalúrgica"),
      o("fundicion", "Fundición"),
      o("maquinaria-agricola", "Maquinaria agrícola"),
      o("carrocerias", "Carrocerías"),
      o("estructuras", "Estructuras metálicas"),
    ],
  },
  {
    id: "forestal",
    label: "Forestal y maderera",
    options: [
      o("aserraderos", "Aserraderos"),
      o("muebles", "Muebles y carpintería industrial"),
      o("tanino", "Tanino / Extractos"),
      o("biomasa", "Biomasa / Pellets"),
    ],
  },
  {
    id: "textil",
    label: "Textil y calzado",
    options: [
      o("desmotadoras", "Desmotadoras de algodón"),
      o("hilanderias", "Hilanderías"),
      o("confeccion", "Confección industrial"),
      o("calzado", "Calzado y cuero"),
    ],
  },
  {
    id: "quimica",
    label: "Química y plásticos",
    options: [
      o("envases", "Envases y embalajes"),
      o("fertilizantes", "Fertilizantes / Agroquímicos"),
      o("plasticos", "Plásticos y polímeros"),
    ],
  },
  {
    id: "construccion",
    label: "Construcción y minería",
    options: [
      o("ceramicas", "Cerámicas / Ladrilleras"),
      o("hormigon", "Hormigón elaborado"),
      o("canteras", "Canteras / Áridos"),
      o("premoldeados", "Premoldeados"),
    ],
  },
  {
    id: "tecnologia",
    label: "Tecnología y biotecnología",
    options: [
      o("software", "Software industrial"),
      o("biotecnologia", "Biotecnología aplicada"),
      o("energias", "Energías renovables"),
    ],
  },
];

/* ------------------------------------------------------------------ Servicios */

export const serviceCategories: OptionGroup[] = [
  {
    id: "hogar",
    label: "Mantenimiento de hogar, obras y piletas",
    options: [
      o("piletas", "Piscinas / Pileteros (limpieza y pintura)"),
      o("jardineria", "Jardinería y paisajismo"),
      o("plomeria", "Plomería / Gasista"),
      o("electricidad", "Electricidad / Iluminación"),
      o("pintura", "Pintura e impermeabilización"),
      o("cerrajeria", "Cerrajería"),
    ],
  },
  {
    id: "climatizacion",
    label: "Climatización y electrodomésticos",
    options: [
      o("aire", "Instalación y service de aire acondicionado / Refrigeración"),
      o("calefaccion", "Calefacción"),
      o("reparacion", "Reparación de equipos"),
    ],
  },
  {
    id: "rurales",
    label: "Servicios rurales y de campo",
    options: [
      o("fumigacion", "Fumigación / Pulverización"),
      o("cosecha", "Cosecha y siembra a terceros"),
      o("desmonte", "Desmonte / Movimiento de suelos"),
      o("alambrados", "Alambrados y mantenimiento de instalaciones"),
    ],
  },
  {
    id: "transporte",
    label: "Transporte, fletes y mudanzas",
    options: [
      o("fletes", "Fletes urbanos y de carga"),
      o("mudanzas", "Mudanzas"),
      o("hacienda", "Transporte de hacienda / granos"),
      o("gruas", "Grúas / Carretones"),
    ],
  },
  {
    id: "limpieza",
    label: "Limpieza, control y sanitización",
    options: [
      o("plagas", "Control de plagas / Fumigación urbana e industrial"),
      o("final-obra", "Limpieza final de obra"),
      o("tanques", "Sanitización de tanques de agua"),
    ],
  },
  {
    id: "seguridad",
    label: "Seguridad e instalaciones técnicas",
    options: [
      o("camaras", "Cámaras de seguridad / Alarmas"),
      o("portones", "Automatización de portones"),
      o("cercos", "Cercos eléctricos"),
      o("solares", "Instalaciones solares"),
    ],
  },
];

/* -------------------------------------------------------------------- Turismo */

export const tourismCategories: OptionGroup[] = [
  {
    id: "alojamiento",
    label: "Alojamiento y hospedaje",
    options: [
      o("hoteles", "Hoteles"),
      o("hosterias", "Hosterías / Posadas"),
      o("cabanas", "Cabañas"),
      o("aparthoteles", "Aparthoteles"),
      o("estancias", "Estancias turísticas / Turismo rural"),
      o("glamping", "Glamping / Campings"),
    ],
  },
  {
    id: "gastronomia",
    label: "Gastronomía y experiencias",
    options: [
      o("restaurantes", "Restaurantes y parrillas regionales"),
      o("bodegas", "Bodegas / Viñedos"),
      o("casas-de-te", "Casas de té / Gastronomía típica"),
      o("cervecerias", "Cervecerías artesanales"),
      o("bares", "Bares con encanto"),
    ],
  },
  {
    id: "activo",
    label: "Turismo activo, naturaleza y excursiones",
    options: [
      o("guias", "Guías de turismo habilitados"),
      o("ecoturismo", "Ecoturismo / Avistaje de aves"),
      o("aventura", "Turismo de aventura (trekking, kayak, 4x4)"),
      o("pesca", "Pesca deportiva"),
      o("nauticos", "Paseos náuticos"),
    ],
  },
  {
    id: "cultural",
    label: "Atractivos culturales e históricos",
    options: [
      o("hitos", "Estancias e hitos históricos"),
      o("museos", "Museos y centros culturales"),
      o("artesanias", "Rutas artesanales / Ferias regionales"),
      o("reservas", "Parques provinciales y reservas naturales"),
    ],
  },
  {
    id: "bienestar",
    label: "Bienestar y termas",
    options: [o("termas", "Complejos termales / Spas"), o("relax", "Centros de relajación y descanso")],
  },
];

/**
 * Zonas turísticas de cada provincia, con coordenadas aproximadas
 * (sirven para ubicar en el mapa las fichas de ejemplo).
 */
export const touristZones: Record<string, { name: string; lat: number; lng: number }[]> = {
  "buenos-aires": [
    { name: "Costa Atlántica", lat: -38.0, lng: -57.55 },
    { name: "Sierra de la Ventana", lat: -38.14, lng: -61.79 },
    { name: "Tandil", lat: -37.32, lng: -59.13 },
    { name: "Delta del Paraná (Tigre)", lat: -34.42, lng: -58.58 },
    { name: "San Antonio de Areco", lat: -34.25, lng: -59.47 },
  ],
  caba: [
    { name: "San Telmo", lat: -34.621, lng: -58.373 },
    { name: "Palermo", lat: -34.578, lng: -58.426 },
    { name: "Recoleta", lat: -34.588, lng: -58.393 },
    { name: "La Boca", lat: -34.635, lng: -58.363 },
    { name: "Puerto Madero", lat: -34.611, lng: -58.363 },
  ],
  catamarca: [
    { name: "San Fernando del Valle de Catamarca", lat: -28.47, lng: -65.78 },
    { name: "Ruta del Adobe (Fiambalá)", lat: -27.69, lng: -67.62 },
    { name: "Belén", lat: -27.65, lng: -67.03 },
    { name: "Antofagasta de la Sierra", lat: -26.06, lng: -67.4 },
  ],
  chaco: [
    { name: "Resistencia", lat: -27.45, lng: -58.99 },
    { name: "El Impenetrable", lat: -25.2, lng: -61.6 },
    { name: "Isla del Cerrito", lat: -27.29, lng: -58.62 },
    { name: "Presidencia Roque Sáenz Peña", lat: -26.79, lng: -60.44 },
    { name: "Parque Nacional Chaco", lat: -26.81, lng: -59.61 },
  ],
  chubut: [
    { name: "Península Valdés", lat: -42.5, lng: -64.0 },
    { name: "Puerto Madryn", lat: -42.77, lng: -65.04 },
    { name: "Esquel y Comarca Andina", lat: -42.91, lng: -71.32 },
    { name: "Trelew y Gaiman", lat: -43.29, lng: -65.4 },
  ],
  cordoba: [
    { name: "Valle de Punilla", lat: -31.24, lng: -64.47 },
    { name: "Traslasierra", lat: -31.94, lng: -65.19 },
    { name: "Valle de Calamuchita", lat: -32.07, lng: -64.54 },
    { name: "Córdoba capital", lat: -31.42, lng: -64.19 },
    { name: "Sierras Chicas", lat: -31.15, lng: -64.29 },
  ],
  corrientes: [
    { name: "Esteros del Iberá", lat: -28.54, lng: -57.17 },
    { name: "Corrientes capital", lat: -27.47, lng: -58.83 },
    { name: "Paso de la Patria", lat: -27.32, lng: -58.57 },
    { name: "Goya", lat: -29.14, lng: -59.26 },
  ],
  "entre-rios": [
    { name: "Termas de Federación", lat: -30.98, lng: -57.92 },
    { name: "Colón", lat: -32.22, lng: -58.14 },
    { name: "Gualeguaychú", lat: -33.01, lng: -58.52 },
    { name: "Paraná", lat: -31.73, lng: -60.53 },
    { name: "Delta entrerriano", lat: -33.6, lng: -58.9 },
  ],
  formosa: [
    { name: "Formosa capital", lat: -26.18, lng: -58.17 },
    { name: "Bañado La Estrella", lat: -24.5, lng: -60.4 },
    { name: "Parque Nacional Río Pilcomayo", lat: -25.06, lng: -58.17 },
  ],
  jujuy: [
    { name: "Quebrada de Humahuaca", lat: -23.21, lng: -65.35 },
    { name: "Puna y Salinas Grandes", lat: -23.6, lng: -65.9 },
    { name: "Yungas", lat: -23.75, lng: -64.85 },
    { name: "San Salvador de Jujuy", lat: -24.19, lng: -65.3 },
  ],
  "la-pampa": [
    { name: "Santa Rosa", lat: -36.62, lng: -64.29 },
    { name: "Parque Nacional Lihué Calel", lat: -37.95, lng: -65.6 },
    { name: "General Acha", lat: -37.38, lng: -64.6 },
  ],
  "la-rioja": [
    { name: "Talampaya", lat: -29.8, lng: -67.83 },
    { name: "Chilecito y Famatina", lat: -29.16, lng: -67.5 },
    { name: "La Rioja capital", lat: -29.41, lng: -66.86 },
    { name: "Villa Unión", lat: -29.31, lng: -68.23 },
  ],
  mendoza: [
    { name: "Valle de Uco", lat: -33.6, lng: -69.15 },
    { name: "Alta Montaña", lat: -32.82, lng: -69.92 },
    { name: "Mendoza y Luján de Cuyo", lat: -32.95, lng: -68.85 },
    { name: "San Rafael", lat: -34.62, lng: -68.33 },
    { name: "Malargüe", lat: -35.47, lng: -69.58 },
  ],
  misiones: [
    { name: "Cataratas del Iguazú", lat: -25.69, lng: -54.44 },
    { name: "San Ignacio y ruinas jesuíticas", lat: -27.26, lng: -55.53 },
    { name: "Saltos del Moconá", lat: -27.15, lng: -53.9 },
    { name: "Posadas", lat: -27.37, lng: -55.9 },
  ],
  neuquen: [
    { name: "San Martín de los Andes", lat: -40.16, lng: -71.35 },
    { name: "Villa La Angostura", lat: -40.76, lng: -71.65 },
    { name: "Villa Pehuenia y Caviahue", lat: -38.88, lng: -71.17 },
    { name: "Neuquén capital", lat: -38.95, lng: -68.06 },
  ],
  "rio-negro": [
    { name: "San Carlos de Bariloche", lat: -41.13, lng: -71.31 },
    { name: "El Bolsón", lat: -41.96, lng: -71.53 },
    { name: "Las Grutas", lat: -40.81, lng: -65.08 },
    { name: "Viedma", lat: -40.81, lng: -63.0 },
  ],
  salta: [
    { name: "Salta capital", lat: -24.79, lng: -65.41 },
    { name: "Valles Calchaquíes (Cafayate)", lat: -26.07, lng: -65.98 },
    { name: "Quebrada de las Conchas", lat: -25.8, lng: -65.75 },
    { name: "Puna salteña", lat: -24.22, lng: -66.32 },
  ],
  "san-juan": [
    { name: "Ischigualasto", lat: -30.0, lng: -67.85 },
    { name: "Valle de Calingasta", lat: -31.33, lng: -69.42 },
    { name: "San Juan capital", lat: -31.54, lng: -68.53 },
    { name: "Rodeo y Cuesta del Viento", lat: -30.21, lng: -69.13 },
  ],
  "san-luis": [
    { name: "Merlo y Valle del Conlara", lat: -32.34, lng: -65.01 },
    { name: "Potrero de los Funes", lat: -33.22, lng: -66.23 },
    { name: "Sierra de las Quijadas", lat: -32.48, lng: -67.03 },
    { name: "El Trapiche", lat: -33.1, lng: -66.06 },
  ],
  "santa-cruz": [
    { name: "El Calafate y glaciares", lat: -50.34, lng: -72.27 },
    { name: "El Chaltén", lat: -49.33, lng: -72.89 },
    { name: "Puerto Deseado", lat: -47.75, lng: -65.9 },
    { name: "Los Antiguos", lat: -46.55, lng: -71.62 },
  ],
  "santa-fe": [
    { name: "Rosario", lat: -32.95, lng: -60.66 },
    { name: "Santa Fe capital", lat: -31.63, lng: -60.7 },
    { name: "Islas del Paraná", lat: -32.9, lng: -60.6 },
    { name: "Reconquista", lat: -29.15, lng: -59.65 },
  ],
  "santiago-del-estero": [
    { name: "Termas de Río Hondo", lat: -27.5, lng: -64.86 },
    { name: "Santiago del Estero capital", lat: -27.79, lng: -64.26 },
    { name: "Sierras de Guasayán", lat: -28.0, lng: -64.85 },
  ],
  "tierra-del-fuego": [
    { name: "Ushuaia y Canal Beagle", lat: -54.8, lng: -68.3 },
    { name: "Tolhuin y Lago Fagnano", lat: -54.51, lng: -67.2 },
    { name: "Río Grande", lat: -53.79, lng: -67.7 },
  ],
  tucuman: [
    { name: "Tafí del Valle", lat: -26.85, lng: -65.71 },
    { name: "San Miguel de Tucumán", lat: -26.82, lng: -65.22 },
    { name: "Yungas y San Javier", lat: -26.78, lng: -65.38 },
    { name: "Amaicha del Valle", lat: -26.59, lng: -65.92 },
  ],
};

/* -------------------------------------------------------------- Profesionales */

export type Profession = { id: string; label: string; singular: string; terms: string[]; title: [string, string] };

/** Profesiones habilitadas, en orden alfabético. */
export const professions: Profession[] = [
  { id: "abogados", label: "Abogados", singular: "Abogado/a", terms: ["abogado", "abogada", "letrado"], title: ["Dr.", "Dra."] },
  {
    id: "agrimensores",
    label: "Agrimensores / Ingenieros agrimensores",
    singular: "Ingeniero/a agrimensor/a",
    terms: ["agrimensor", "agrimensura", "mensura", "ingeniero agrimensor"],
    title: ["Agrim.", "Agrim."],
  },
  { id: "arquitectos", label: "Arquitectos", singular: "Arquitecto/a", terms: ["arquitecto", "arquitecta"], title: ["Arq.", "Arq."] },
  {
    id: "contadores",
    label: "Contadores públicos",
    singular: "Contador/a público/a",
    terms: ["contador", "contadora", "contable"],
    title: ["Cr.", "Cra."],
  },
  {
    id: "corredores",
    label: "Corredores inmobiliarios matriculados",
    singular: "Corredor/a inmobiliario/a",
    terms: ["corredor", "inmobiliario", "inmobiliaria"],
    title: ["Corr.", "Corr."],
  },
  {
    id: "escribanos",
    label: "Escribanos / Notarios públicos",
    singular: "Escribano/a",
    terms: ["escribano", "escribana", "notario", "escribania"],
    title: ["Esc.", "Esc."],
  },
  {
    id: "agronomos",
    label: "Ingenieros agrónomos",
    singular: "Ingeniero/a agrónomo/a",
    terms: ["agronomo", "ingeniero agronomo", "agronomia"],
    title: ["Ing. Agr.", "Ing. Agr."],
  },
  {
    id: "civiles",
    label: "Ingenieros civiles / ambientales",
    singular: "Ingeniero/a civil / ambiental",
    terms: ["ingeniero civil", "ingeniero ambiental", "civil", "ambiental"],
    title: ["Ing.", "Ing."],
  },
  {
    id: "mmo",
    label: "Maestros mayores de obra",
    singular: "Maestro/a mayor de obra",
    terms: ["maestro mayor de obra", "mmo", "obra"],
    title: ["M.M.O.", "M.M.O."],
  },
  {
    id: "martilleros",
    label: "Martilleros públicos",
    singular: "Martillero/a público/a",
    terms: ["martillero", "martillera", "rematador"],
    title: ["Mart.", "Mart."],
  },
  {
    id: "tasadores",
    label: "Tasadores / Peritos evaluadores",
    singular: "Tasador/a",
    terms: ["tasador", "tasadora", "perito", "tasacion"],
    title: ["Tas.", "Tas."],
  },
  {
    id: "veterinarios",
    label: "Veterinarios / Zootecnistas",
    singular: "Veterinario/a",
    terms: ["veterinario", "veterinaria", "zootecnista"],
    title: ["Vet.", "Vet."],
  },
];

/* ------------------------------------------------- Desarrollos inmobiliarios */

export const developmentTypes: Option[] = [
  o("edificios", "Edificios / Torres"),
  o("barrios", "Barrios cerrados / Countries"),
  o("loteos", "Loteos / Urbanizaciones"),
  o("condominios", "Condominios"),
  o("locales", "Locales / Oficinas"),
];

export const developmentStates: Option[] = [
  o("pozo", "En pozo"),
  o("construccion", "En construcción"),
  o("inmediata", "Posesión inmediata"),
];

export const developmentAmenities: Option[] = [
  o("piscina", "Piscina"),
  o("sum", "SUM"),
  o("seguridad", "Seguridad 24 hs"),
  o("cocheras", "Cocheras"),
];

/* ------------------------------------------------------------------- Ayudas */

export const labelOf = (list: Option[], id: string | null | undefined) => list.find((x) => x.id === id)?.label ?? "";

export function groupLabelOf(groups: OptionGroup[], id: string) {
  for (const g of groups) {
    const found = g.options.find((x) => x.id === id);
    if (found) return found.label;
  }
  return "";
}

export const groupOf = (groups: OptionGroup[], id: string) => groups.find((g) => g.options.some((x) => x.id === id));

/** Compara textos sin mayúsculas ni tildes. */
export const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
