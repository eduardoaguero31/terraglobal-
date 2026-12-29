"use client";

import {
  BedDouble,
  Bus,
  ChartColumn,
  Clapperboard,
  Compass,
  Drone,
  LandPlot,
  Luggage,
  MapPin,
  SprayCan,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { useT } from "@/lib/site";

type Service = { id: string; name: string; text: string; term: string; icon: LucideIcon };

export const agroServices: Service[] = [
  { id: "agrimensor", name: "Ing. agrimensor", text: "Mensuras, loteos y planos.", term: "ingeniero agrimensor", icon: LandPlot },
  {
    id: "dron-rural",
    name: "Trabajo de dron rural",
    text: "Relevamientos y mapeo de campos con drone.",
    term: "servicio de drone rural",
    icon: Drone,
  },
  {
    id: "fumigacion-drone",
    name: "Fumigación con drone",
    text: "Aplicaciones con drone en cultivos.",
    term: "fumigación con drone",
    icon: SprayCan,
  },
  {
    id: "datos-agro",
    name: "Datos agro",
    text: "Mapas, índices y datos para el campo.",
    term: "datos agro agricultura de precisión",
    icon: ChartColumn,
  },
  {
    id: "filmacion-agro",
    name: "Filmaciones agro con drone",
    text: "Videos y fotos aéreas de campos.",
    term: "filmación aérea con drone campo",
    icon: Clapperboard,
  },
];

export const tourismServices: Service[] = [
  {
    id: "agencias",
    name: "Agencias de viaje",
    text: "Paquetes, pasajes y viajes organizados.",
    term: "agencia de viajes",
    icon: Luggage,
  },
  {
    id: "excursiones",
    name: "Excursiones y guías",
    text: "Paseos, excursiones y guías de turismo.",
    term: "excursiones turismo",
    icon: Compass,
  },
  {
    id: "alojamiento",
    name: "Alojamiento",
    text: "Hoteles, cabañas, hosterías y campings.",
    term: "alojamiento hotel cabañas",
    icon: BedDouble,
  },
  {
    id: "gastronomia",
    name: "Gastronomía",
    text: "Restaurantes, bodegas y comidas regionales.",
    term: "restaurantes",
    icon: UtensilsCrossed,
  },
  {
    id: "transporte",
    name: "Transporte turístico",
    text: "Traslados, alquiler de autos y combis.",
    term: "traslados turísticos alquiler de autos",
    icon: Bus,
  },
];

/** Rubros de servicios (agro o turismo) con búsqueda en Google Maps para la zona. */
export default function ServiceDirectory({ province, kind = "agro" }: { province?: string; kind?: "agro" | "turismo" }) {
  const items = kind === "turismo" ? tourismServices : agroServices;
  const { L } = useT();
  const where = [province, "Argentina"].filter(Boolean).join(", ");
  return L(
    <div className="pro-services">
      {items.map(({ id, name, text, term, icon: Icon }) => (
        <article key={id} className="pro-service">
          <span className="pro-service-icon">
            <Icon />
          </span>
          <h3>{name}</h3>
          <p>{text}</p>
          <small className="pro-service-soon">
            {kind === "turismo" ? "Muy pronto, empresas anotadas" : "Muy pronto, profesionales anotados"}
          </small>
          <a
            href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(term + " " + where)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Buscar en mapas <MapPin size={14} />
          </a>
        </article>
      ))}
    </div>,
  );
}
