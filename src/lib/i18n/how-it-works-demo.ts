/**
 * Copy dell'esempio nella sezione "Come funziona": la domanda in chat, il
 * titolo della classifica prodotti e l'azione sul link del carrello. Sta qui
 * e non nel dizionario perché è un blocco unico usato da un solo componente
 * (stessa scelta di `hero-chips.ts`).
 */
export type DemoCopy = {
  /** Domanda del cliente nella bolla di chat. */
  question: string;
  /** Etichetta sopra la classifica dei prodotti. */
  bestSellers: string;
  /** Azione sul link al carrello generato dall'agente. */
  cart: string;
};

const DEMO_COPY: Record<string, DemoCopy> = {
  it: {
    question: "Quali sono i più venduti del negozio? Mandami il link al carrello.",
    bestSellers: "Più venduti",
    cart: "Copia link carrello",
  },
  en: {
    question: "What are the store's best sellers? Send me the cart link.",
    bestSellers: "Best sellers",
    cart: "Copy cart link",
  },
  es: {
    question: "¿Cuáles son los más vendidos de la tienda? Envíame el enlace al carrito.",
    bestSellers: "Más vendidos",
    cart: "Copiar enlace del carrito",
  },
  de: {
    question: "Was sind die Bestseller im Shop? Schick mir den Warenkorb-Link.",
    bestSellers: "Bestseller",
    cart: "Warenkorb-Link kopieren",
  },
  fr: {
    question: "Quels sont les meilleures ventes de la boutique ? Envoie-moi le lien du panier.",
    bestSellers: "Meilleures ventes",
    cart: "Copier le lien panier",
  },
};

/** Copy dell'esempio per la lingua corrente (inglese come fallback). */
export function demoCopy(locale: string): DemoCopy {
  return DEMO_COPY[locale] ?? DEMO_COPY.en;
}
