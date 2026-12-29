/**
 * Fichas de ejemplo de los directorios de cada provincia (industrias, servicios,
 * turismo, profesionales y desarrollos). Se generan siempre iguales a partir de
 * las localidades de la provincia, para mostrar cómo funcionan los buscadores
 * mientras no haya empresas y profesionales reales cargados. Todas llevan demo: true
 * y se muestran con la etiqueta "Ejemplo".
 */
import {
  developmentAmenities,
  developmentTypes,
  industrialSectors,
  professions,
  serviceCategories,
  touristZones,
  tourismCategories,
  type OptionGroup,
} from "@/lib/catalog";

export type Locality = { name: string; department?: string; lat: number; lng: number };
export type GalleryPhoto = { file: string; caption?: string; author?: string; license?: string; sourceUrl?: string; category?: string };

export type DirectoryEntry = {
  id: string;
  demo: true;
  name: string;
  /** Rubro, categoría o profesión (id de la subcategoría). */
  category: string;
  /** Grupo o sector al que pertenece la subcategoría. */
  group: string;
  locality: string;
  lat: number;
  lng: number;
  description: string;
  keywords: string[];
  badges: string[];
  /** Industrias: parque industrial donde está radicada. */
  park?: string | null;
  certifications?: string[];
  /** Servicios: localidades donde trabaja. */
  coverage?: string[];
  /** Servicios y turismo: tiene local u oficina a la calle. */
  office?: boolean;
  /** Turismo: zona turística. */
  zone?: string;
  photo?: GalleryPhoto | null;
  /** Profesionales. */
  person?: { title: string; first: string; last: string; license: string; specialty?: string };
};

export type Development = {
  id: string;
  demo: true;
  name: string;
  developerId: string;
  type: string;
  state: string;
  progress: number;
  locality: string;
  financing: boolean;
  financingText: string;
  units: string[];
  priceFrom: number;
  amenities: string[];
  delivery: string;
  description: string;
};

export type Developer = {
  id: string;
  demo: true;
  name: string;
  office: string;
  locality: string;
  since: number;
  delivered: { name: string; year: number; locality: string }[];
};

/* ----------------------------------------------------------- azar repetible */

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function random(seed: string) {
  let a = hash(seed);
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
  const pick = <T,>(list: T[]) => list[Math.floor(next() * list.length)];
  const chance = (p: number) => next() < p;
  const some = <T,>(list: T[], min: number, max: number) => {
    const copy = [...list];
    const out: T[] = [];
    const n = Math.min(copy.length, int(min, max));
    while (out.length < n) out.push(copy.splice(Math.floor(next() * copy.length), 1)[0]);
    return out;
  };
  return { next, int, pick, chance, some };
}

const near = (r: ReturnType<typeof random>, value: number, spread = 0.03) => +(value + (r.next() - 0.5) * spread).toFixed(5);

/** Las ciudades más grandes aparecen primero en los datos de la provincia: se eligen más seguido. */
function pickLocality(r: ReturnType<typeof random>, localities: Locality[]) {
  const i = Math.min(localities.length - 1, Math.floor(Math.pow(r.next(), 1.6) * localities.length));
  return localities[i];
}

const subcategories = (groups: OptionGroup[]) => groups.flatMap((g) => g.options.map((x) => ({ ...x, group: g.id })));

/* ------------------------------------------------------------------ nombres */

const neutralNames = [
  "San José",
  "La Unión",
  "El Progreso",
  "Los Álamos",
  "La Esperanza",
  "Santa Rita",
  "Las Acacias",
  "El Ceibo",
  "La Aurora",
  "Horizonte",
  "Tres Hermanos",
  "Los Robles",
  "Nueva Era",
  "El Molino",
  "Don Mateo",
  "La Florida",
];

const industrialPrefix: Record<string, string[]> = {
  lactea: ["Lácteos", "Cremería", "Usina Láctea"],
  frigorifica: ["Frigorífico", "Carnes"],
  molinera: ["Molino", "Acopio y Cereales"],
  olivicola: ["Olivícola", "Aceites"],
  frutihorticola: ["Frutihortícola", "Empaque"],
  bebidas: ["Bebidas", "Aguas y Jugos"],
  metalurgica: ["Metalúrgica", "Talleres Metalúrgicos"],
  fundicion: ["Fundición"],
  "maquinaria-agricola": ["Maquinarias Agrícolas", "Implementos"],
  carrocerias: ["Carrocerías"],
  estructuras: ["Estructuras Metálicas", "Galpones"],
  aserraderos: ["Aserradero", "Maderas"],
  muebles: ["Muebles", "Carpintería Industrial"],
  tanino: ["Extractos Naturales", "Taninos"],
  biomasa: ["Pellets", "Biomasa"],
  desmotadoras: ["Desmotadora", "Algodonera"],
  hilanderias: ["Hilandería", "Hilados"],
  confeccion: ["Confecciones", "Textil"],
  calzado: ["Calzados", "Curtiembre"],
  envases: ["Envases", "Embalajes"],
  fertilizantes: ["Agroinsumos", "Fertilizantes"],
  plasticos: ["Plásticos", "Polímeros"],
  ceramicas: ["Cerámica", "Ladrillos"],
  hormigon: ["Hormigones"],
  canteras: ["Áridos", "Canteras"],
  premoldeados: ["Premoldeados"],
  software: ["Software Industrial", "Automatización"],
  biotecnologia: ["Biotecnología", "Bioinsumos"],
  energias: ["Energías Renovables", "Solar"],
};

const industrialProducts: Record<string, string> = {
  lactea: "leche, quesos y dulce de leche",
  frigorifica: "carne vacuna y porcina, frigorífico con cámaras",
  molinera: "harinas, acopio y secado de granos",
  olivicola: "aceite de oliva y aceitunas",
  frutihorticola: "frutas y hortalizas frescas, empaque",
  bebidas: "aguas, jugos y bebidas",
  metalurgica: "piezas mecanizadas, torno CNC y corte láser",
  fundicion: "piezas de fundición gris y nodular",
  "maquinaria-agricola": "sembradoras, tolvas y acoplados",
  carrocerias: "carrocerías y semirremolques",
  estructuras: "naves, galpones y estructuras metálicas",
  aserraderos: "madera aserrada, tirantes y tablas",
  muebles: "muebles de serie y carpintería a medida",
  tanino: "tanino y extractos vegetales",
  biomasa: "pellets y biomasa para calderas",
  desmotadoras: "fibra y semilla de algodón",
  hilanderias: "hilados de algodón",
  confeccion: "ropa de trabajo y confección para terceros",
  calzado: "calzado, cueros y marroquinería",
  envases: "envases, cajas y film",
  fertilizantes: "fertilizantes y agroquímicos",
  plasticos: "caños, piezas inyectadas y polímeros",
  ceramicas: "ladrillos, cerámicos y tejas",
  hormigon: "hormigón elaborado y bombeo",
  canteras: "piedra partida, arena y ripio",
  premoldeados: "postes, losas y piezas premoldeadas",
  software: "software de gestión de planta y automatización",
  biotecnologia: "bioinsumos y análisis de laboratorio",
  energias: "parques solares, eficiencia energética y biogás",
};

const servicePrefix: Record<string, string[]> = {
  piletas: ["Piletas", "Piscinas"],
  jardineria: ["Jardines", "Paisajismo"],
  plomeria: ["Plomería y Gas"],
  electricidad: ["Electricidad", "Instalaciones Eléctricas"],
  pintura: ["Pinturas", "Impermeabilizaciones"],
  cerrajeria: ["Cerrajería"],
  aire: ["Frío y Climatización", "Aires"],
  calefaccion: ["Calefacción"],
  reparacion: ["Service Técnico"],
  fumigacion: ["Aplicaciones Agrícolas", "Pulverizaciones"],
  cosecha: ["Servicios Agrícolas", "Contratista Rural"],
  desmonte: ["Movimientos de Suelo"],
  alambrados: ["Alambrados"],
  fletes: ["Fletes"],
  mudanzas: ["Mudanzas"],
  hacienda: ["Transporte de Hacienda", "Transportes"],
  gruas: ["Grúas y Carretones"],
  plagas: ["Control de Plagas"],
  "final-obra": ["Limpieza de Obra"],
  tanques: ["Limpieza de Tanques"],
  camaras: ["Seguridad Electrónica", "Alarmas"],
  portones: ["Portones Automáticos"],
  cercos: ["Cercos Eléctricos"],
  solares: ["Energía Solar"],
};

const serviceKeywords: Record<string, string> = {
  piletas: "piletero, limpieza de piscinas, pintura de piletas",
  jardineria: "césped, jardinería, poda, paisajismo",
  plomeria: "plomero, gasista matriculado, destapaciones",
  electricidad: "electricista, iluminación, tableros",
  pintura: "pintor, impermeabilización de techos",
  cerrajeria: "cerrajero, aperturas, cambio de cerraduras",
  aire: "aire acondicionado, instalación, service, refrigeración",
  calefaccion: "calefacción, calderas, losa radiante",
  reparacion: "reparación de electrodomésticos y equipos",
  fumigacion: "fumigación, pulverización terrestre y aérea",
  cosecha: "cosecha, siembra, contratista",
  desmonte: "desmonte, movimiento de suelos, máquinas viales",
  alambrados: "alambrados, tranqueras, mantenimiento rural",
  fletes: "fletes, carga, repartos",
  mudanzas: "mudanzas, embalaje, guardamuebles",
  hacienda: "transporte de hacienda y granos, camiones",
  gruas: "grúas, carretones, traslado de maquinaria",
  plagas: "control de plagas, fumigación urbana e industrial, desinsectación",
  "final-obra": "limpieza final de obra",
  tanques: "limpieza y sanitización de tanques de agua",
  camaras: "cámaras de seguridad, alarmas, monitoreo",
  portones: "automatización de portones, motores",
  cercos: "cercos eléctricos perimetrales",
  solares: "paneles solares, termotanques solares",
};

const tourismPrefix: Record<string, string[]> = {
  hoteles: ["Hotel", "Gran Hotel"],
  hosterias: ["Hostería", "Posada"],
  cabanas: ["Cabañas"],
  aparthoteles: ["Apart"],
  estancias: ["Estancia"],
  glamping: ["Glamping", "Camping"],
  restaurantes: ["Parrilla", "Restaurante"],
  bodegas: ["Bodega"],
  "casas-de-te": ["Casa de Té", "Cocina Regional"],
  cervecerias: ["Cervecería"],
  bares: ["Bar"],
  guias: ["Guías", "Excursiones"],
  ecoturismo: ["Avistaje", "Ecoturismo"],
  aventura: ["Aventura", "Expediciones"],
  pesca: ["Pesca Deportiva"],
  nauticos: ["Paseos Náuticos"],
  hitos: ["Casco Histórico"],
  museos: ["Centro Cultural"],
  artesanias: ["Feria Artesanal"],
  reservas: ["Reserva Natural"],
  termas: ["Termas", "Spa"],
  relax: ["Spa", "Centro de Descanso"],
};

const tourismNames = [
  "del Río",
  "Los Ceibos",
  "El Mirador",
  "La Posta",
  "Los Aromos",
  "Las Lomas",
  "El Remanso",
  "La Querencia",
  "del Bosque",
  "Las Piedras",
  "El Encuentro",
  "La Huella",
  "Los Sauces",
  "Paso Alto",
];

const wineProvinces = new Set([
  "mendoza",
  "san-juan",
  "salta",
  "la-rioja",
  "catamarca",
  "neuquen",
  "rio-negro",
  "cordoba",
  "buenos-aires",
  "entre-rios",
  "jujuy",
  "tucuman",
]);

const firstNames = {
  f: ["María Eugenia", "Lucía", "Carolina", "Valeria", "Florencia", "Gabriela", "Natalia", "Paula", "Mariana", "Silvina", "Romina", "Cecilia", "Julieta", "Andrea"],
  m: ["Martín", "Pablo", "Diego", "Federico", "Gustavo", "Javier", "Sebastián", "Hernán", "Leandro", "Marcelo", "Nicolás", "Ricardo", "Esteban", "Alejandro"],
};
const lastNames = [
  "Acosta",
  "Benítez",
  "Cabrera",
  "Domínguez",
  "Echeverría",
  "Fernández",
  "Giménez",
  "Herrera",
  "Ibarra",
  "Juárez",
  "Ledesma",
  "Medina",
  "Navarro",
  "Ojeda",
  "Paz",
  "Quiroga",
  "Ramírez",
  "Sosa",
  "Toledo",
  "Urquiza",
  "Vera",
  "Zalazar",
  "Aguirre",
  "Bustos",
  "Correa",
  "Díaz",
  "Funes",
  "Godoy",
  "Molina",
  "Romero",
];

const specialties: Record<string, string[]> = {
  abogados: ["Derecho inmobiliario", "Derecho agrario", "Sucesiones", "Derecho comercial"],
  agrimensores: ["Mensuras y loteos", "Georreferenciación", "Subdivisiones"],
  arquitectos: ["Vivienda unifamiliar", "Proyectos comerciales", "Dirección de obra"],
  contadores: ["Impuestos", "Sociedades", "Agro"],
  corredores: ["Campos", "Propiedades urbanas", "Locales y oficinas"],
  escribanos: ["Escrituras", "Sucesiones", "Sociedades"],
  agronomos: ["Asesoramiento agrícola", "Suelos", "Ganadería"],
  civiles: ["Cálculo estructural", "Estudios de impacto ambiental", "Obras hidráulicas"],
  mmo: ["Planos municipales", "Dirección de obra"],
  martilleros: ["Remates judiciales", "Remates de hacienda", "Tasaciones"],
  tasadores: ["Tasación de campos", "Tasación urbana", "Pericias judiciales"],
  veterinarios: ["Grandes animales", "Sanidad de rodeos", "Producción porcina"],
};

const developerNames = ["Horizonte", "Altos", "Del Parque", "Nuevo Sol", "Puerta Norte", "Las Lomas", "Mirador", "Cimientos", "Terra Nova", "Arboleda"];
const developmentNames = ["Mirador", "Los Álamos", "Plaza Norte", "Vista Verde", "Las Acacias", "Del Sol", "Ribera", "Alto Parque", "Los Pinos", "La Arboleda", "Costanera", "Jardines"];
const developmentPrefix: Record<string, string[]> = {
  edificios: ["Torre", "Edificio"],
  barrios: ["Barrio", "Country"],
  loteos: ["Loteo", "Urbanización"],
  condominios: ["Condominio"],
  locales: ["Centro Comercial", "Oficinas"],
};

const months = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

/* ---------------------------------------------------------------- generadores */

export function industries(slug: string, province: string, localities: Locality[]) {
  if (!localities.length) return { items: [] as DirectoryEntry[], parks: [] as string[] };
  const r = random(slug + ":industrias");
  const parks = localities.slice(0, Math.min(2, localities.length)).map((l) => "Parque Industrial " + l.name);
  const subs = subcategories(industrialSectors);
  const used = new Set<string>();
  const items: DirectoryEntry[] = [];
  const total = r.int(14, 18);
  for (let i = 0; items.length < total && i < total * 4; i++) {
    const sub = i < industrialSectors.length ? subs.filter((s) => s.group === industrialSectors[i].id)[0] : r.pick(subs);
    const suffix = r.pick(neutralNames);
    const name = r.pick(industrialPrefix[sub.id]) + " " + suffix;
    if (used.has(name) || used.has(sub.id + suffix)) continue;
    used.add(name).add(sub.id + suffix);
    const parkIndex = r.chance(0.6) ? r.int(0, parks.length - 1) : -1;
    const place = parkIndex >= 0 ? localities[parkIndex] : pickLocality(r, localities);
    const agro = sub.group === "agroindustria";
    items.push({
      id: "ind-" + slug + "-" + items.length,
      demo: true,
      name,
      category: sub.id,
      group: sub.group,
      locality: place.name,
      lat: near(r, place.lat),
      lng: near(r, place.lng),
      description:
        "Empresa de ejemplo del rubro " +
        sub.label.toLowerCase() +
        ", con planta en " +
        place.name +
        ". Produce " +
        industrialProducts[sub.id] +
        " para el mercado regional y nacional.",
      keywords: [sub.label, industrialProducts[sub.id], province],
      badges: parkIndex >= 0 ? [parks[parkIndex]] : [],
      park: parkIndex >= 0 ? parks[parkIndex] : null,
      certifications: r.some(agro ? ["SENASA", "HACCP", "BPM (Buenas Prácticas de Manufactura)"] : ["ISO 9001", "ISO 14001", "ISO 45001"], 0, 2),
    });
  }
  return { items, parks };
}

export function services(slug: string, province: string, localities: Locality[]) {
  if (!localities.length) return [] as DirectoryEntry[];
  const r = random(slug + ":servicios");
  const subs = subcategories(serviceCategories);
  const used = new Set<string>();
  const items: DirectoryEntry[] = [];
  const total = r.int(16, 20);
  for (let i = 0; items.length < total && i < total * 4; i++) {
    const sub = i < serviceCategories.length ? subs.filter((s) => s.group === serviceCategories[i].id)[0] : r.pick(subs);
    const suffix = r.pick(neutralNames);
    const name = r.pick(servicePrefix[sub.id]) + " " + suffix;
    if (used.has(name) || used.has(sub.id + suffix)) continue;
    used.add(name).add(sub.id + suffix);
    const base = pickLocality(r, localities);
    const others = r.some(
      localities.filter((l) => l.name !== base.name),
      0,
      3,
    );
    items.push({
      id: "srv-" + slug + "-" + items.length,
      demo: true,
      name,
      category: sub.id,
      group: sub.group,
      locality: base.name,
      lat: near(r, base.lat),
      lng: near(r, base.lng),
      description: "Prestador de ejemplo: " + serviceKeywords[sub.id] + ". Presupuestos sin cargo en la zona de cobertura.",
      keywords: [sub.label, serviceKeywords[sub.id]],
      badges: [],
      coverage: [base.name, ...others.map((l) => l.name)],
      office: r.chance(0.5),
    });
  }
  return items;
}

export function tourism(slug: string, province: string, localities: Locality[], media: GalleryPhoto[]) {
  const zones = touristZones[slug] ?? localities.slice(0, 4).map((l) => ({ name: l.name, lat: l.lat, lng: l.lng }));
  if (!zones.length) return [] as DirectoryEntry[];
  const r = random(slug + ":turismo");
  const subs = subcategories(tourismCategories).filter((s) => s.id !== "bodegas" || wineProvinces.has(slug));
  // Foto ilustrativa de la galería de la provincia, según el tipo de propuesta.
  const prefer: Record<string, string[]> = {
    alojamiento: ["turismo", "paisaje", "ciudad"],
    gastronomia: ["ciudad", "produccion", "arquitectura"],
    activo: ["paisaje", "turismo", "naturaleza"],
    cultural: ["patrimonio", "arquitectura", "ciudad"],
    bienestar: ["paisaje", "turismo"],
  };
  const photoTurn: Record<string, number> = {};
  const photoFor = (group: string) => {
    const wanted = media.filter((m) => (prefer[group] || []).includes(m.category || ""));
    const list = wanted.length ? wanted : media;
    if (!list.length) return null;
    photoTurn[group] = (photoTurn[group] ?? r.int(0, list.length - 1)) + 1;
    return list[photoTurn[group] % list.length];
  };
  const used = new Set<string>();
  const items: DirectoryEntry[] = [];
  const total = r.int(18, 22);
  for (let i = 0; items.length < total && i < total * 4; i++) {
    const sub = i < tourismCategories.length ? subs.filter((s) => s.group === tourismCategories[i].id)[0] : r.pick(subs);
    const name = r.pick(tourismPrefix[sub.id]) + " " + r.pick(tourismNames);
    if (used.has(name)) continue;
    used.add(name);
    const zone = zones[Math.min(zones.length - 1, Math.floor(Math.pow(r.next(), 1.3) * zones.length))];
    const badges = [];
    if (r.chance(0.7)) badges.push("Prestador turístico verificado");
    if (r.chance(0.35)) badges.push("Turismo sustentable");
    items.push({
      id: "tur-" + slug + "-" + items.length,
      demo: true,
      name,
      category: sub.id,
      group: sub.group,
      locality: zone.name,
      zone: zone.name,
      lat: near(r, zone.lat, 0.06),
      lng: near(r, zone.lng, 0.06),
      description:
        "Propuesta de ejemplo de " +
        sub.label.toLowerCase() +
        " en " +
        zone.name +
        ". Consultá disponibilidad, tarifas y actividades directamente con el prestador.",
      keywords: [sub.label, zone.name, province],
      badges,
      office: true,
      photo: photoFor(sub.group),
    });
  }
  return items;
}

export function professionals(slug: string, province: string, localities: Locality[]) {
  if (!localities.length) return [] as DirectoryEntry[];
  const r = random(slug + ":profesionales");
  const items: DirectoryEntry[] = [];
  const used = new Set<string>();
  for (const prof of professions) {
    const count = prof.id === "escribanos" || prof.id === "abogados" ? r.int(2, 4) : r.int(1, 3);
    for (let n = 0; n < count; n++) {
      const gender = r.chance(0.5) ? "f" : "m";
      const first = r.pick(firstNames[gender]);
      const last = r.pick(lastNames);
      if (used.has(first + last)) continue;
      used.add(first + last);
      const place = pickLocality(r, localities);
      const title = prof.title[gender === "f" ? 1 : 0];
      const specialty = r.pick(specialties[prof.id]);
      items.push({
        id: "pro-" + slug + "-" + items.length,
        demo: true,
        name: title + " " + first + " " + last,
        category: prof.id,
        group: "profesionales",
        locality: place.name,
        lat: near(r, place.lat),
        lng: near(r, place.lng),
        description: prof.singular + " · " + specialty + ".",
        keywords: [prof.label, ...prof.terms, specialty],
        badges: ["Matrícula oficial verificada"],
        office: r.chance(0.7),
        person: { title, first, last, license: "M.P. " + r.int(1000, 9999), specialty },
      });
    }
  }
  return items;
}

export function developments(slug: string, province: string, localities: Locality[]) {
  if (!localities.length) return { items: [] as Development[], developers: [] as Developer[] };
  const r = random(slug + ":desarrollos");
  const developers: Developer[] = r.some(developerNames, 3, 3).map((word, i) => {
    const home = localities[Math.min(i, localities.length - 1)];
    const name = r.pick(["Grupo " + word, word + " Desarrollos", "Constructora " + word]);
    return {
      id: "dev-" + slug + "-" + i,
      demo: true,
      name,
      office: "Oficina comercial de ejemplo · " + home.name + ", " + province,
      locality: home.name,
      since: r.int(1995, 2015),
      delivered: r.some(developmentNames, 2, 4).map((dn) => ({
        name: r.pick(["Edificio", "Barrio", "Torre", "Loteo"]) + " " + dn,
        year: r.int(2012, 2025),
        locality: pickLocality(r, localities).name,
      })),
    };
  });
  const items: Development[] = [];
  const used = new Set<string>();
  const total = r.int(6, 8);
  for (let i = 0; items.length < total && i < total * 4; i++) {
    const type = i < developmentTypes.length ? developmentTypes[i].id : r.pick(developmentTypes).id;
    const name = r.pick(developmentPrefix[type]) + " " + r.pick(developmentNames);
    if (used.has(name)) continue;
    used.add(name);
    const state = r.pick(["pozo", "construccion", "construccion", "inmediata"]);
    const progress = state === "pozo" ? r.int(0, 10) : state === "construccion" ? r.int(2, 9) * 10 : 100;
    const place = pickLocality(r, localities);
    const financing = r.chance(0.65);
    const year = 2027 + (state === "pozo" ? r.int(1, 2) : 0);
    const units =
      type === "edificios" || type === "condominios"
        ? r.some(["Monoambientes", "1 dormitorio", "2 dormitorios", "3 dormitorios"], 2, 3).sort()
        : type === "locales"
          ? ["Locales desde 40 m²", "Oficinas desde 35 m²"]
          : ["Lotes desde " + r.pick([300, 360, 450, 600]) + " m²"];
    const priceFrom =
      type === "loteos" ? r.int(8, 25) * 1000 : type === "barrios" ? r.int(25, 60) * 1000 : r.int(45, 140) * 1000;
    items.push({
      id: "des-" + slug + "-" + items.length,
      demo: true,
      name,
      developerId: developers[items.length % developers.length].id,
      type,
      state,
      progress,
      locality: place.name,
      financing,
      financingText: financing ? r.pick(["Anticipo del 30% y cuotas en pesos", "Anticipo y hasta 36 cuotas", "Financiación directa en cuotas"]) : "",
      units,
      priceFrom,
      amenities: r.some(
        developmentAmenities.map((a) => a.id),
        1,
        4,
      ),
      delivery: state === "inmediata" ? "Posesión inmediata" : "Entrega estimada: " + months[r.int(0, 11)] + " " + year,
      description:
        "Emprendimiento de ejemplo en " +
        place.name +
        ". Consultá disponibilidad, planos y condiciones con el equipo comercial de la desarrolladora.",
    });
  }
  return { items, developers };
}
