// Modalidades comerciales (publicaciones pagas y publicidad) y estados de las solicitudes.

export const commercialStatuses = [
  "Pendiente de cotización",
  "Cotizada",
  "Pagada",
  "Activa",
  "Finalizada",
  "Rechazada",
];

export type CommercialPlan = {
  id: string;
  group: "Publicaciones" | "Publicidad";
  name: string;
  term: string;
  detail: string;
  billing: string;
};

export const commercialPlans: CommercialPlan[] = [
  {
    id: "organizador-subastas",
    group: "Publicaciones",
    name: "Espacio para organizadores de subastas",
    term: "Por evento o campaña a convenir",
    detail: "Para martilleros y organizadores de todo el país: difusión de subastas online con enlace a su plataforma.",
    billing: "Espacio comercial a cotizar",
  },
  {
    id: "individual",
    group: "Publicaciones",
    name: "Publicación individual",
    term: "30 días",
    detail: "Una propiedad con descripción, ubicación y contacto.",
    billing: "Pago único por publicación",
  },
  {
    id: "destacada",
    group: "Publicaciones",
    name: "Publicación destacada",
    term: "30 días",
    detail: "Tu propiedad sale primero, arriba de las demás, con la etiqueta «Destacada».",
    billing: "Pago único por publicación",
  },
  {
    id: "pack",
    group: "Publicaciones",
    name: "Pack inmobiliaria",
    term: "5 publicaciones · 30 días cada una",
    detail: "Una propuesta para inmobiliarias con varias propiedades.",
    billing: "Pago único por paquete",
  },
  {
    id: "banner-portada",
    group: "Publicidad",
    name: "Publicidad en portada",
    term: "Campaña de 7 días",
    detail: "Espacio de marca en la página principal del portal.",
    billing: "Precio fijo por campaña",
  },
  {
    id: "banner-provincia",
    group: "Publicidad",
    name: "Publicidad por provincia",
    term: "Campaña de 30 días",
    detail: "Presencia de marca dirigida a una provincia elegida.",
    billing: "Precio fijo por campaña",
  },
  {
    id: "perfil",
    group: "Publicidad",
    name: "Perfil profesional patrocinado",
    term: "30 días",
    detail: "Visibilidad para inmobiliarias, abogados, escribanos y contadores.",
    billing: "Pago único por período",
  },
];

export const paymentOptions = ["Mercado Pago", "Transferencia bancaria", "Payway / link de pago", "A convenir"];
