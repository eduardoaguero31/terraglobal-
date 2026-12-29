// Tipos de los datos de cada provincia (src/data/provincias/<slug>.json).
// Los datos salen de fuentes oficiales y cada bloque cita sus fuentes por id.

export type Sourced = { sources: string[] };
export type TextBlock = Sourced & { title: string; text: string };
export type NamedItem = Sourced & { name: string; detail?: string };

export type Locality = { name: string; department: string; lat: number; lng: number; georefId: string };

export type ClimateStation = Sourced & {
  name: string;
  omm: string;
  period: string;
  meanAnnual: number;
  maxMeanAnnual: number;
  minMeanAnnual: number;
  summerMean: number;
  winterMean: number;
  januaryMax: number;
  julyMin: number;
  precipitationAnnual: number;
  precipitationWarm: number;
  precipitationCold: number;
  rainiestMonth: string;
  driestMonth: string;
};

export type Source = {
  id: string;
  publisher: string;
  title: string;
  url: string;
  year?: string | number;
  accessed: string;
  note?: string;
};

export type ProvinceProfile = {
  officialName: string;
  capital: Sourced & { name: string };
  alternateCapital?: Sourced & { name: string; detail: string };
  region: Sourced & { name: string };
  area: Sourced & { km2: number; note?: string };
  population: Sourced & { value: number; year: number };
  departments?: Sourced & { value: number | string };
  localities: Sourced & { items: Locality[] };
  limits: Sourced & { text: string };
  provincialization?: Sourced & { text: string };
  institutional: NamedItem[];
  history: TextBlock[];
  geography: {
    blocks: TextBlock[];
    altitude: (Sourced & { place: string; meters?: number; detail?: string })[];
  };
  climate: { summary: TextBlock; stations: ClimateStation[]; notes: TextBlock[] };
  economy: TextBlock[];
  infrastructure: {
    routes?: NamedItem;
    airports: NamedItem[];
    ports: NamedItem[];
    railways: NamedItem[];
    bridges: NamedItem[];
    borderCrossings: NamedItem[];
  };
  sources: Source[];
};

export type GalleryPhoto = {
  file: string;
  width: number;
  height: number;
  category: string;
  caption: string;
  alt: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
};

export type ProvinceData = {
  profile: ProvinceProfile | null;
  verifiedAt?: string;
  media: GalleryPhoto[];
};
