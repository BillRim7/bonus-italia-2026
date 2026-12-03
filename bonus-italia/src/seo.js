// Titoli, descrizioni e URL puliti di ogni pagina del sito.
// Usato sia dal prerender (build) sia dal browser durante la navigazione.

export const SITE_NAME = "Bonus Italia 2026";

const pages = {
  all: {
    path: "/",
    h1: "Guida Completa ai Bonus Italia",
    title: "Bonus Italia 2026: guida completa a tutte le agevolazioni",
    description:
      "Tutti i bonus e le agevolazioni attive in Italia nel 2026: famiglia, anziani, disabilità, studenti, casa, bollette, lavoro e salute. Importi, soglie ISEE e come fare domanda.",
  },
  famiglia: {
    h1: "Bonus Famiglia 2026",
    title: "Bonus Famiglia 2026: Assegno Unico, Asilo Nido e altri aiuti",
    description:
      "Bonus per le famiglie nel 2026: Assegno Unico, Bonus Asilo Nido, Bonus Mamme, Carta Dedicata a Te e Assegno di Inclusione. Importi, requisiti ISEE e come richiederli.",
  },
  anziani: {
    h1: "Bonus Anziani 2026",
    title: "Bonus Anziani 2026: agevolazioni e assegni per over 65",
    description:
      "Agevolazioni per anziani nel 2026: Assegno Sociale, Carta Acquisti, esenzione canone RAI e ticket sanitario, bonus bollette. Requisiti, importi e come fare domanda.",
  },
  disabili: {
    h1: "Bonus Disabilità 2026",
    title: "Bonus Disabilità 2026: Legge 104, invalidità e agevolazioni",
    description:
      "Agevolazioni per persone con disabilità nel 2026: indennità di accompagnamento, pensione di invalidità, Legge 104, bonus caregiver e agevolazioni auto. Importi e requisiti.",
  },
  studenti: {
    h1: "Bonus Studenti 2026",
    title: "Bonus Studenti 2026: Carta Cultura, borse di studio e aiuti",
    description:
      "Bonus per studenti e giovani nel 2026: Carta della Cultura Giovani, Carta del Merito, borse di studio e agevolazioni universitarie. Requisiti ISEE e come fare domanda.",
  },
  casa: {
    h1: "Bonus Casa 2026",
    title: "Bonus Casa 2026: Ristrutturazioni, Ecobonus e Bonus Mobili",
    description:
      "Bonus casa nel 2026: Bonus Ristrutturazioni, Ecobonus, Conto Termico 3.0, Bonus Mobili e barriere architettoniche. Detrazioni, importi, requisiti e scadenze.",
  },
  mobilita: {
    h1: "Bonus Mobilità 2026",
    title: "Bonus Mobilità 2026: auto, trasporti e incentivi",
    description:
      "Bonus mobilità nel 2026: incentivi auto, agevolazioni per il trasporto pubblico e contributi per la mobilità sostenibile. Requisiti, importi e come richiederli.",
  },
  lavoro: {
    h1: "Bonus Lavoro 2026",
    title: "Bonus Lavoro 2026: NASpI, incentivi assunzione e sostegni",
    description:
      "Bonus lavoro nel 2026: indennità di disoccupazione, incentivi all'assunzione e sostegni per lavoratori e autonomi. Importi, requisiti e come presentare domanda.",
  },
  bollette: {
    h1: "Bonus Bollette 2026",
    title: "Bonus Bollette 2026: sconti luce, gas e acqua con ISEE",
    description:
      "Bonus bollette nel 2026: bonus sociale luce, gas e acqua, soglie ISEE e agevolazioni per clienti vulnerabili. Scopri chi ne ha diritto e come ottenerli.",
  },
  salute: {
    h1: "Bonus Salute 2026",
    title: "Bonus Salute 2026: esenzioni ticket, psicologo e detrazioni",
    description:
      "Bonus salute nel 2026: esenzioni ticket, bonus psicologo, detrazioni per spese mediche e altre agevolazioni sanitarie. Requisiti ISEE e come fare domanda.",
  },
};

export const categoryIds = Object.keys(pages);

export function pathForCategory(id) {
  return id === "all" || !pages[id] ? "/" : `/${id}`;
}

export function categoryFromPath(pathname) {
  const slug = pathname.replace(/^\/+|\/+$/g, "");
  return slug && slug !== "all" && pages[slug] ? slug : "all";
}

export function pageSeo(id) {
  const page = pages[id] ?? pages.all;
  return { ...page, path: pathForCategory(id) };
}

function setAttr(selector, attr, value) {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

// Aggiorna title, description, canonical e tag social quando si cambia categoria.
export function applySeo(id) {
  const { title, description, path } = pageSeo(id);
  const url = window.location.origin + path;
  document.title = title;
  setAttr('meta[name="description"]', "content", description);
  setAttr('link[rel="canonical"]', "href", url);
  setAttr('meta[property="og:title"]', "content", title);
  setAttr('meta[property="og:description"]', "content", description);
  setAttr('meta[property="og:url"]', "content", url);
  setAttr('meta[name="twitter:title"]', "content", title);
  setAttr('meta[name="twitter:description"]', "content", description);
}
