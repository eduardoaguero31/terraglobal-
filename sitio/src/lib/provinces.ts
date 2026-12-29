import provinceAssets from "@/data/provincias-fotos.json";

export type ProvinceAsset = (typeof provinceAssets)[number];

export type Province = {
  name: string;
  slug: string;
  region: string;
  place: string;
  asset?: ProvinceAsset;
};

/** Convierte un nombre en slug de URL: "Entre Ríos" → "entre-rios". */
export const slugify = (name: string) =>
  name === "Ciudad Autónoma de Buenos Aires"
    ? "caba"
    : name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/ /g, "-");

const regions = [
  "Costa, ciudades y campo",
  "Paisajes del noroeste",
  "Naturaleza del litoral",
  "Patagonia atlántica",
  "Sierras y ciudades",
  "Litoral argentino",
  "Ríos y naturaleza",
  "Norte argentino",
  "Quebradas y pueblos",
  "Llanuras y ciudades",
  "Paisajes del oeste",
  "Cordillera y ciudades",
  "Selva y ciudades",
  "Patagonia andina",
  "Cordillera y costa",
  "Valles del norte",
  "Paisajes de Cuyo",
  "Sierras y localidades",
  "Patagonia austral",
  "Ciudades del litoral",
  "Termas y ciudades",
  "Patagonia fueguina",
  "Valles y ciudades",
  "Capital de Argentina",
];

const places = [
  "Mar del Plata",
  "San Fernando del Valle de Catamarca",
  "Resistencia",
  "Puerto Madryn",
  "Villa Carlos Paz",
  "Corrientes",
  "Colón",
  "Formosa",
  "Purmamarca",
  "Santa Rosa",
  "Villa Unión",
  "Mendoza",
  "Puerto Iguazú",
  "Villa La Angostura",
  "San Carlos de Bariloche",
  "Cafayate",
  "San Juan",
  "El Trapiche",
  "El Calafate",
  "Rosario",
  "Termas de Río Hondo",
  "Ushuaia",
  "Tafí del Valle",
  "Buenos Aires",
];

export const provinces: Province[] = [
  "Buenos Aires",
  "Catamarca",
  "Chaco",
  "Chubut",
  "Córdoba",
  "Corrientes",
  "Entre Ríos",
  "Formosa",
  "Jujuy",
  "La Pampa",
  "La Rioja",
  "Mendoza",
  "Misiones",
  "Neuquén",
  "Río Negro",
  "Salta",
  "San Juan",
  "San Luis",
  "Santa Cruz",
  "Santa Fe",
  "Santiago del Estero",
  "Tierra del Fuego",
  "Tucumán",
  "Ciudad Autónoma de Buenos Aires",
].map((name, i) => ({
  name,
  slug: slugify(name),
  region: regions[i],
  place: places[i],
  asset: provinceAssets.find((a) => a.slug === slugify(name)),
}));

/** Foto principal de la provincia. */
export function provinceImage(p: Province) {
  return p.asset?.image || "/img/hero.webp";
}

/** Nombre de una provincia a partir de su slug. */
export function provinceName(slug: string) {
  return provinces.find((p) => p.slug === slug)?.name || slug;
}
