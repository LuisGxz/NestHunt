import type { Dict } from "./i18n";
import type { TourStep } from "@/components/providers/tour-provider";

/** Coach-mark tour for the main search screen (everyone). */
export const SEARCH_TOUR: Dict<TourStep[]> = {
  en: [
    {
      target: "filters",
      title: "Filter to your home",
      body: "Narrow by buy/rent, price, beds, type and amenities. The list and map update instantly.",
      tip: "set a price range, then watch the count change.",
    },
    {
      target: "map",
      title: "Search by map",
      body: "Pan or zoom the map and listings refresh to match the area in view. Hover a price pin to highlight its card.",
      tip: "drag the map — results follow.",
    },
    {
      target: "first-card",
      title: "Save the ones you love",
      body: "Tap the heart on any listing to save it. Sign in first — your favorites sync across the map and detail pages.",
      tip: "open a listing to see its gallery, specs and neighborhood map.",
    },
  ],
  es: [
    {
      target: "filters",
      title: "Filtra hacia tu casa",
      body: "Acota por compra/alquiler, precio, habitaciones, tipo y comodidades. Lista y mapa se actualizan al instante.",
      tip: "pon un rango de precio y mira cambiar el conteo.",
    },
    {
      target: "map",
      title: "Busca por mapa",
      body: "Mueve o haz zoom y las propiedades se actualizan según el área visible. Pasa el cursor por un pin para resaltar su card.",
      tip: "arrastra el mapa — los resultados siguen.",
    },
    {
      target: "first-card",
      title: "Guarda las que te gusten",
      body: "Toca el corazón en cualquier propiedad. Entra primero — tus favoritos se sincronizan en mapa y detalle.",
      tip: "abre una propiedad para ver galería, specs y mapa de zona.",
    },
  ],
};

/** Coach-mark tour for the agent dashboard. */
export const AGENT_TOUR: Dict<TourStep[]> = {
  en: [
    {
      target: "new-listing",
      title: "Publish a listing",
      body: "Create a listing with details, amenities and a map location buyers will find in search.",
      tip: "drop the pin on the map while creating it.",
    },
    {
      target: "listing-card",
      title: "Manage your listings",
      body: "Edit or remove any listing here. Drafts stay private until you publish them.",
      tip: "edit one and toggle it to draft.",
    },
  ],
  es: [
    {
      target: "new-listing",
      title: "Publica una propiedad",
      body: "Crea una propiedad con detalles, comodidades y ubicación en el mapa que los compradores encontrarán al buscar.",
      tip: "coloca el pin en el mapa al crearla.",
    },
    {
      target: "listing-card",
      title: "Gestiona tus propiedades",
      body: "Edita o elimina cualquier propiedad aquí. Los borradores quedan privados hasta publicarlos.",
      tip: "edita una y cámbiala a borrador.",
    },
  ],
};

export interface Scenarios {
  ahaTitle: string;
  ahaBody: string;
  buyerTitle: string;
  buyer: string[];
  agentTitle: string;
  agent: string[];
}

export const SCENARIOS: Dict<Scenarios> = {
  en: {
    ahaTitle: "The “aha” — try both roles",
    ahaBody:
      "Open two tabs: publish a listing as the agent (agent@nesthunt.dev), then switch to the buyer (user@nesthunt.dev), find it on the map, and save it.",
    buyerTitle: "As a buyer",
    buyer: [
      "Pan the map around Asheville to search a specific area.",
      "Filter by price, beds and amenities like a backyard or garage.",
      "Open a listing for its gallery, specs and neighborhood map.",
      "Save favorites and revisit them on the Saved page.",
    ],
    agentTitle: "As an agent",
    agent: [
      "Publish a new listing and drop its pin on the map.",
      "Save it as a draft, then publish when it's ready.",
      "Edit or delete your listings from the dashboard.",
    ],
  },
  es: {
    ahaTitle: "El momento “ajá” — prueba ambos roles",
    ahaBody:
      "Abre dos pestañas: publica una propiedad como agente (agent@nesthunt.dev), luego cambia al comprador (user@nesthunt.dev), encuéntrala en el mapa y guárdala.",
    buyerTitle: "Como comprador",
    buyer: [
      "Mueve el mapa por Asheville para buscar una zona concreta.",
      "Filtra por precio, habitaciones y comodidades como jardín o garaje.",
      "Abre una propiedad para ver galería, specs y mapa de zona.",
      "Guarda favoritos y vuelve a ellos en la página de Guardados.",
    ],
    agentTitle: "Como agente",
    agent: [
      "Publica una propiedad nueva y coloca su pin en el mapa.",
      "Guárdala como borrador y publícala cuando esté lista.",
      "Edita o elimina tus propiedades desde el panel.",
    ],
  },
};
