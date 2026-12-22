/**
 * Testi della sezione Visitatori (card con il globo e pagina delle analitiche
 * dei siti pubblicati), usati da dashboard e Command Center.
 * shortcut: solo it/en, le altre lingue ricadono sull'inglese; tradurre insieme alla pagina Crea.
 */

import es from "./translations/es/visitors";
import de from "./translations/de/visitors";
import fr from "./translations/fr/visitors";
import zh from "./translations/zh/visitors";
import ja from "./translations/ja/visitors";
import ru from "./translations/ru/visitors";
import fi from "./translations/fi/visitors";
import ro from "./translations/ro/visitors";
import hu from "./translations/hu/visitors";
import ar from "./translations/ar/visitors";
import sk from "./translations/sk/visitors";
import pl from "./translations/pl/visitors";
import el from "./translations/el/visitors";
const it = {
  title: "Visitatori",
  period7: "Ultimi 7 giorni",
  period30: "Ultimi 30 giorni",
  periodLabel: "Periodo",
  visits: "Visite",
  pageviews: "Visualizzazioni di pagina",
  live: "Sul sito adesso",
  topCountry: "Paese principale",
  avgTime: "Tempo medio",
  bounce: "Escono dopo una pagina",
  vsPrevious: "rispetto ai {n} giorni prima",
  openAll: "Tutte le analitiche dei siti",
  globeLabel: "Globo dei visitatori: {countries}",
  globeEmpty: "Globo dei visitatori: ancora nessuna visita",
  dragHint: "Trascina il globo per girarlo",
  countries: "Paesi",
  pages: "Pagine più viste",
  sources: "Da dove arrivano",
  direct: "Accesso diretto",
  devices: "Dispositivi",
  mobile: "Telefono",
  desktop: "Computer",
  tablet: "Tablet",
  daily: "Visite al giorno",
  recent: "Ultime visite",
  justNow: "adesso",
  minutesAgo: "{n} min fa",
  noSite: "Non hai ancora pubblicato un sito. Crealo e pubblicalo gratis dalla pagina Crea: qui vedrai chi lo visita e da dove.",
  noSiteProject: "Il sito di questo progetto non è ancora pubblicato. Pubblicalo dalla sezione Sito: qui vedrai chi lo visita e da dove.",
  createSite: "Crea un sito",
  openSite: "Vai al sito",
  noVisits: "Ancora nessuna visita in questo periodo. Condividi il link del sito: le visite compaiono qui appena arrivano.",
  none: "Nessun dato",
  allSites: "Tutti i siti",
  siteLabel: "Sito",
  sitesCount: "{n} siti",
  loadError: "Non riesco a caricare le visite. Riprova tra poco.",
  retry: "Riprova",
};

export type VisitorsCopy = typeof it;

const en: VisitorsCopy = {
  title: "Visitors",
  period7: "Last 7 days",
  period30: "Last 30 days",
  periodLabel: "Period",
  visits: "Visits",
  pageviews: "Page views",
  live: "On the site now",
  topCountry: "Top country",
  avgTime: "Average time",
  bounce: "Leave after one page",
  vsPrevious: "vs the {n} days before",
  openAll: "All site analytics",
  globeLabel: "Visitor globe: {countries}",
  globeEmpty: "Visitor globe: no visits yet",
  dragHint: "Drag the globe to turn it",
  countries: "Countries",
  pages: "Most viewed pages",
  sources: "Where they come from",
  direct: "Direct",
  devices: "Devices",
  mobile: "Phone",
  desktop: "Computer",
  tablet: "Tablet",
  daily: "Visits per day",
  recent: "Latest visits",
  justNow: "just now",
  minutesAgo: "{n} min ago",
  noSite: "You haven't published a site yet. Create one and publish it for free from the Create page: you'll see who visits it and from where.",
  noSiteProject: "This project's site isn't published yet. Publish it from the Site section to see who visits it and from where.",
  createSite: "Create a site",
  openSite: "Go to the site",
  noVisits: "No visits in this period yet. Share the site link: visits show up here as they arrive.",
  none: "No data",
  allSites: "All sites",
  siteLabel: "Site",
  sitesCount: "{n} sites",
  loadError: "Couldn't load the visits. Try again in a moment.",
  retry: "Try again",
};

const COPY: Record<string, VisitorsCopy> = {
  it,
  en,
  es,
  de,
  fr,
  zh,
  ja,
  ru,
  fi,
  ro,
  hu,
  ar,
  sk,
  pl,
  el,
};

export function visitorsCopy(locale: string): VisitorsCopy {
  return COPY[locale] ?? en;
}
