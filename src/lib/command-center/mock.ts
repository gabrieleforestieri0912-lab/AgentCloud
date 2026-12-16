/**
 * Dati dimostrativi del Command Center (Fase 1, dietro flag di anteprima).
 * Rispecchiano lo schema di docs/command-center.md: in Fase 2 le stesse forme
 * arrivano dalle API. Date relative a `now`, così calendario e feed sono
 * sempre attuali.
 */
import type { Integration } from "./plan";

export type Lang = "it" | "en";
export type AgentState = "active" | "waiting" | "scheduled" | "paused" | "error";
export type ActivityStatus = "running" | "done" | "waiting_approval" | "failed";

/** Lo stato "in attesa" non si salva: deriva dalle bozze pendenti in inbox. */
export type ProjectAgent = { slug: string; state: "active" | "scheduled" | "paused"; autopilot: boolean; instructions: string };
export type Project = {
  id: string;
  name: string;
  brief: string;
  color: string;
  palette: string[];
  tone: string;
  integrations: { id: Integration; connected: boolean }[];
  agents: ProjectAgent[];
  metrics: { carts: number; cartsValue: number; tickets: number; hours: number };
  credits: number;
};
export type Activity = { id: string; projectId: string; agent: string; at: number; status: ActivityStatus; text: string };
export type MessageKind = "report" | "alert" | "question" | "draft";
export type InboxMessage = {
  id: string;
  projectId: string;
  agent: string;
  kind: MessageKind;
  subject: string;
  body: string;
  at: number;
  read: boolean;
  /** Bozza da approvare: email a un cliente o modifica al sito. */
  draft?: { target: "customer" | "site"; to?: string; subject?: string; body: string };
  status?: "pending" | "sent" | "applied" | "rejected";
};
export type CalendarEvent = {
  id: string;
  projectId: string;
  agent: string;
  title: string;
  instructions: string;
  at: number;
  minutes: number;
  repeat?: string;
  paused: boolean;
};
export type SiteSection = "hero" | "benefits" | "products" | "reviews" | "faq" | "lead" | "footer";
export type SiteSpec = { style: "bold" | "minimal"; heroVariant: 0 | 1; sections: SiteSection[] };
export type SiteContent = {
  brand: string;
  hero: [string, string][];
  cta: string;
  benefits: [string, string][];
  products: [string, string][];
  reviews: [string, string][];
  faq: [string, string][];
  lead: [string, string];
};

const H = 3_600_000;
const D = 24 * H;

/** Copia in due lingue: il primo valore è l'italiano. */
const L = (lang: Lang, itText: string, enText: string) => (lang === "it" ? itText : enText);

function atToday(now: number, h: number, m: number, dayOffset = 0): number {
  const d = new Date(now);
  d.setHours(h, m, 0, 0);
  return d.getTime() + dayOffset * D;
}

export function mockProjects(lang: Lang): Project[] {
  return [
    {
      id: "caffe-monte",
      name: "Caffè Monte",
      brief: L(lang,
        "Voglio lanciare un brand di caffè artigianale su Shopify e automatizzare supporto e marketing",
        "I want to launch a specialty coffee brand on Shopify and automate support and marketing"),
      color: "#7a4a2b",
      palette: ["#2b1a12", "#7a4a2b", "#e9d8c4", "#f7f1ea", "#2f6be0"],
      tone: L(lang, "Caldo, competente, mai pomposo", "Warm, knowledgeable, never pompous"),
      integrations: [
        { id: "shopify", connected: true },
        { id: "gmail", connected: true },
        { id: "instagram", connected: true },
        { id: "whatsapp", connected: false },
      ],
      agents: [
        { slug: "web-store-architect", state: "active", autopilot: false, instructions: L(lang, "Stile essenziale, foto di prodotto grandi, niente pop-up.", "Clean style, large product photos, no pop-ups.") },
        { slug: "cart-recovery-agent", state: "active", autopilot: false, instructions: L(lang, "Sconto massimo 10%, solo dal secondo promemoria.", "10% max discount, only from the second reminder.") },
        { slug: "support-agent", state: "active", autopilot: true, instructions: L(lang, "Rispondi entro un'ora, firma 'Il team di Caffè Monte'.", "Reply within an hour, sign as 'The Caffè Monte team'.") },
        { slug: "order-shipping-manager", state: "scheduled", autopilot: true, instructions: L(lang, "Segnala gli ordini fermi da più di 48 ore.", "Flag orders stuck for more than 48 hours.") },
        { slug: "social-media-agent", state: "active", autopilot: false, instructions: L(lang, "Due post a settimana, martedì e giovedì.", "Two posts a week, Tuesday and Thursday.") },
      ],
      metrics: { carts: 23, cartsValue: 1842, tickets: 61, hours: 38 },
      credits: 3420,
    },
    {
      id: "fisio-lab",
      name: "Studio Fisio Lab",
      brief: L(lang,
        "Apro uno studio di fisioterapia: mi servono sito, prenotazioni online e recensioni",
        "I'm opening a physiotherapy clinic: I need a website, online booking and reviews"),
      color: "#0f766e",
      palette: ["#0b2a2a", "#0f766e", "#99f6e4", "#f0fdfa", "#2f6be0"],
      tone: L(lang, "Rassicurante, chiaro, professionale", "Reassuring, clear, professional"),
      integrations: [
        { id: "googlecalendar", connected: true },
        { id: "gmail", connected: true },
        { id: "whatsapp", connected: true },
      ],
      agents: [
        { slug: "calendar-booking", state: "active", autopilot: true, instructions: L(lang, "Sedute da 50 minuti, pausa pranzo 13–14.", "50-minute sessions, lunch break 1–2 pm.") },
        { slug: "reviews-agent", state: "active", autopilot: false, instructions: L(lang, "Chiedi la recensione 2 giorni dopo l'ultima seduta.", "Ask for a review 2 days after the last session.") },
        { slug: "lead-capture", state: "active", autopilot: true, instructions: "" },
        { slug: "web-store-architect", state: "scheduled", autopilot: false, instructions: "" },
      ],
      metrics: { carts: 0, cartsValue: 0, tickets: 18, hours: 21 },
      credits: 1260,
    },
  ];
}

export function mockActivity(lang: Lang, now: number): Activity[] {
  const a = (id: string, projectId: string, agent: string, minutesAgo: number, status: ActivityStatus, text: string): Activity =>
    ({ id, projectId, agent, at: now - minutesAgo * 60_000, status, text });
  return [
    a("a1", "caffe-monte", "cart-recovery-agent", 2, "waiting_approval", L(lang, "Ha rilevato un carrello abbandonato di €89 e preparato una bozza email per Giulia R.", "Found an abandoned €89 cart and drafted an email to Giulia R.")),
    a("a2", "caffe-monte", "support-agent", 9, "done", L(lang, "Ha risposto a Marco B. sullo stato dell'ordine #1048", "Replied to Marco B. about order #1048")),
    a("a3", "caffe-monte", "order-shipping-manager", 24, "done", L(lang, "Ha segnalato 2 ordini fermi in magazzino da 3 giorni", "Flagged 2 orders stuck in the warehouse for 3 days")),
    a("a4", "caffe-monte", "web-store-architect", 41, "waiting_approval", L(lang, "Ha proposto una nuova sezione recensioni per la home", "Proposed a new reviews section for the home page")),
    a("a5", "caffe-monte", "social-media-agent", 78, "done", L(lang, "Ha programmato il post di giovedì sulla miscela Etiopia", "Scheduled Thursday's post about the Ethiopia blend")),
    a("a6", "caffe-monte", "web-store-architect", 207, "done", L(lang, "Ha aggiornato la sezione Hero con la nuova promessa", "Updated the Hero section with the new promise")),
    a("a7", "caffe-monte", "support-agent", 260, "done", L(lang, "Ha chiuso 6 ticket sui tempi di spedizione", "Closed 6 tickets about shipping times")),
    a("a8", "caffe-monte", "cart-recovery-agent", 330, "done", L(lang, "Ha recuperato un carrello da €46: ordine #1047", "Recovered a €46 cart: order #1047")),
    a("b1", "fisio-lab", "calendar-booking", 4, "done", L(lang, "Ha confermato la seduta di Luca F. per domani alle 10:00", "Confirmed Luca F.'s session for tomorrow at 10:00")),
    a("b2", "fisio-lab", "reviews-agent", 35, "waiting_approval", L(lang, "Ha preparato la risposta a una recensione da 3 stelle", "Drafted a reply to a 3-star review")),
    a("b3", "fisio-lab", "lead-capture", 92, "done", L(lang, "Ha qualificato un nuovo contatto dal sito: mal di schiena cronico", "Qualified a new lead from the site: chronic back pain")),
    a("b4", "fisio-lab", "calendar-booking", 180, "done", L(lang, "Ha inviato 8 promemoria per gli appuntamenti di domani", "Sent 8 reminders for tomorrow's appointments")),
  ];
}

/** Voci che arrivano "in diretta" nel feed dimostrativo, a giro. */
export function liveActivityPool(lang: Lang): Omit<Activity, "id" | "at" | "status">[] {
  return [
    { projectId: "caffe-monte", agent: "support-agent", text: L(lang, "Sta rispondendo a una domanda sul macinato per moka", "Answering a question about grind size for moka pots") },
    { projectId: "caffe-monte", agent: "cart-recovery-agent", text: L(lang, "Sta controllando i carrelli lasciati nell'ultima ora", "Checking carts left in the last hour") },
    { projectId: "caffe-monte", agent: "order-shipping-manager", text: L(lang, "Sta aggiornando il tracking di 4 spedizioni", "Updating tracking for 4 shipments") },
    { projectId: "fisio-lab", agent: "calendar-booking", text: L(lang, "Sta spostando un appuntamento su richiesta del paziente", "Moving an appointment at the patient's request") },
    { projectId: "fisio-lab", agent: "lead-capture", text: L(lang, "Sta qualificando un contatto arrivato dal modulo del sito", "Qualifying a lead from the website form") },
  ];
}

export function mockInbox(lang: Lang, now: number): InboxMessage[] {
  const m = (x: Omit<InboxMessage, "at"> & { minutesAgo: number }): InboxMessage => {
    const { minutesAgo, ...rest } = x;
    return { ...rest, at: now - minutesAgo * 60_000 };
  };
  return [
    m({
      id: "m1", projectId: "caffe-monte", agent: "cart-recovery-agent", kind: "draft", read: false, minutesAgo: 2, status: "pending",
      subject: L(lang, "Bozza: recupero carrello di Giulia R. (€89)", "Draft: cart recovery for Giulia R. (€89)"),
      body: L(lang,
        "Giulia ha lasciato nel carrello 2 × Miscela Etiopia 250 g e il macinino manuale. È il primo promemoria, quindi nessuno sconto: ho puntato sulla freschezza della tostatura.",
        "Giulia left 2 × Ethiopia blend 250 g and the hand grinder in her cart. It's the first reminder, so no discount: I focused on roast freshness."),
      draft: {
        target: "customer",
        to: "giulia.r@example.com",
        subject: L(lang, "Il tuo caffè è ancora qui (e tostato lunedì)", "Your coffee is still here (roasted on Monday)"),
        body: L(lang,
          "Ciao Giulia,\n\nhai lasciato nel carrello la Miscela Etiopia e il macinino manuale. La tostatura di questa settimana è di lunedì: se ordini entro domani parte con il lotto più fresco.\n\nRiprendi da dove eri rimasta: caffemonte.it/carrello\n\nA presto,\nIl team di Caffè Monte",
          "Hi Giulia,\n\nyou left the Ethiopia blend and the hand grinder in your cart. This week's roast was on Monday: order by tomorrow and it ships from the freshest batch.\n\nPick up where you left off: caffemonte.it/cart\n\nSee you soon,\nThe Caffè Monte team"),
      },
    }),
    m({
      id: "m2", projectId: "caffe-monte", agent: "web-store-architect", kind: "draft", read: false, minutesAgo: 41, status: "pending",
      subject: L(lang, "Proposta: sezione recensioni in home", "Proposal: reviews section on the home page"),
      body: L(lang,
        "Le visite alla home sono salite del 30% con la campagna Instagram, ma il 70% esce prima di arrivare ai prodotti. Propongo una sezione recensioni subito sotto la hero, con le 3 recensioni da 5 stelle più recenti.",
        "Home page visits are up 30% with the Instagram campaign, but 70% leave before reaching the products. I suggest a reviews section right under the hero, with the 3 latest 5-star reviews."),
      draft: { target: "site", body: L(lang, "+ Sezione \"Dicono di noi\" sotto la hero\n+ 3 recensioni verificate da Shopify\n~ CTA della hero: \"Scopri le miscele\" → \"Assaggia la tostatura di questa settimana\"", "+ \"What people say\" section under the hero\n+ 3 verified reviews from Shopify\n~ Hero CTA: \"Discover the blends\" → \"Taste this week's roast\"") },
    }),
    m({
      id: "m3", projectId: "caffe-monte", agent: "support-agent", kind: "draft", read: true, minutesAgo: 95, status: "sent",
      subject: L(lang, "Bozza: risposta al reclamo di Paolo T.", "Draft: reply to Paolo T.'s complaint"),
      body: L(lang,
        "Paolo ha ricevuto il pacco con la confezione rotta. Rientra nel caso 'merce danneggiata': propongo reinvio gratuito. Te la passo perché supera i €30 di valore.",
        "Paolo received the parcel with a broken bag. It falls under 'damaged goods': I suggest a free reshipment. I'm passing it to you because it's over €30."),
      draft: {
        target: "customer",
        to: "paolo.t@example.com",
        subject: L(lang, "Ti rispediamo il caffè, a nostre spese", "We're reshipping your coffee, on us"),
        body: L(lang,
          "Ciao Paolo,\n\nci dispiace: la confezione non doveva arrivare così. Ti rispediamo oggi stesso la Miscela Brasile 500 g, senza costi, e non serve restituire nulla.\n\nRiceverai il nuovo tracking entro stasera.\n\nIl team di Caffè Monte",
          "Hi Paolo,\n\nwe're sorry, the bag should never have arrived like that. We're reshipping the Brazil blend 500 g today at no cost, and there's nothing to send back.\n\nYou'll get the new tracking number by tonight.\n\nThe Caffè Monte team"),
      },
    }),
    m({
      id: "m4", projectId: "caffe-monte", agent: "order-shipping-manager", kind: "alert", read: false, minutesAgo: 24,
      subject: L(lang, "2 ordini fermi da 3 giorni", "2 orders stuck for 3 days"),
      body: L(lang,
        "Gli ordini #1039 e #1041 risultano 'in preparazione' da 72 ore. Il corriere non ha ancora ritirato. Vuoi che scriva ai clienti per avvisarli del ritardo?",
        "Orders #1039 and #1041 have been 'being prepared' for 72 hours. The courier hasn't picked them up yet. Should I write to the customers about the delay?"),
    }),
    m({
      id: "m5", projectId: "caffe-monte", agent: "social-media-agent", kind: "question", read: false, minutesAgo: 130,
      subject: L(lang, "Martedì o giovedì per il lancio della miscela Natale?", "Tuesday or Thursday for the Christmas blend launch?"),
      body: L(lang,
        "I post del giovedì prendono il 40% di interazioni in più, ma martedì c'è la newsletter. Preferisci lanciare insieme alla newsletter o separare i due momenti?",
        "Thursday posts get 40% more engagement, but the newsletter goes out on Tuesday. Do you prefer launching with the newsletter or keeping them apart?"),
    }),
    m({
      id: "m6", projectId: "caffe-monte", agent: "support-agent", kind: "report", read: true, minutesAgo: 60 * 15,
      subject: L(lang, "Riepilogo di ieri: 14 ticket, tempo medio 22 minuti", "Yesterday's summary: 14 tickets, 22 min average"),
      body: L(lang,
        "Ticket chiusi: 14 (12 in autonomia, 2 approvati da te).\nTemi principali: tempi di spedizione (6), macinatura (4), resi (2), altro (2).\nSoddisfazione: 4,8/5 su 9 risposte.\n\nSuggerimento: una FAQ sulla macinatura eviterebbe circa 4 ticket a settimana.",
        "Tickets closed: 14 (12 on my own, 2 approved by you).\nMain topics: shipping times (6), grind size (4), returns (2), other (2).\nSatisfaction: 4.8/5 from 9 replies.\n\nTip: an FAQ on grind size would prevent about 4 tickets a week."),
    }),
    m({
      id: "m7", projectId: "caffe-monte", agent: "cart-recovery-agent", kind: "report", read: true, minutesAgo: 60 * 26,
      subject: L(lang, "Settimana: 23 carrelli recuperati su 61", "This week: 23 of 61 carts recovered"),
      body: L(lang,
        "Valore recuperato: €1.842. Tasso di recupero: 38%, in crescita dal 29% della settimana scorsa.\nIl secondo promemoria con il 10% di sconto converte il doppio del primo.",
        "Value recovered: €1,842. Recovery rate: 38%, up from 29% last week.\nThe second reminder with 10% off converts twice as well as the first."),
    }),
    m({
      id: "n1", projectId: "fisio-lab", agent: "reviews-agent", kind: "draft", read: false, minutesAgo: 35, status: "pending",
      subject: L(lang, "Bozza: risposta alla recensione di Anna M. (3 stelle)", "Draft: reply to Anna M.'s review (3 stars)"),
      body: L(lang, "Anna lamenta l'attesa in sala. La risposta riconosce il problema e spiega il nuovo sistema di promemoria.", "Anna complains about the waiting room. The reply acknowledges it and explains the new reminder system."),
      draft: {
        target: "customer",
        to: "Google Maps",
        body: L(lang,
          "Gentile Anna, grazie per il suo riscontro. Ha ragione: martedì abbiamo accumulato ritardo. Da questa settimana mandiamo un messaggio se l'orario slitta di oltre 10 minuti, così non deve aspettare in sala. Speriamo di rivederla presto. Lo staff di Fisio Lab",
          "Dear Anna, thank you for your feedback. You're right: we ran late on Tuesday. Starting this week we send a message if your time slips by more than 10 minutes, so you don't have to wait in the room. We hope to see you again soon. The Fisio Lab team"),
      },
    }),
    m({
      id: "n2", projectId: "fisio-lab", agent: "calendar-booking", kind: "report", read: false, minutesAgo: 60 * 8,
      subject: L(lang, "Agenda di domani: 9 sedute, 1 buco alle 15:00", "Tomorrow's schedule: 9 sessions, 1 gap at 3 pm"),
      body: L(lang, "Ho proposto lo slot delle 15:00 ai 3 pazienti in lista d'attesa.", "I offered the 3 pm slot to the 3 patients on the waiting list."),
    }),
  ];
}

export function mockEvents(lang: Lang, now: number): CalendarEvent[] {
  const out: CalendarEvent[] = [];
  const add = (e: Omit<CalendarEvent, "paused"> & { paused?: boolean }) => out.push({ paused: false, ...e });
  const today = new Date(now);
  const dow = (today.getDay() + 6) % 7; // 0 = lunedì
  // Ricorrenze espanse su 6 settimane (dalla settimana scorsa a +4).
  for (let w = -1; w <= 4; w++) {
    const monday = atToday(now, 0, 0, -dow + w * 7);
    const at = (dayIdx: number, h: number, m: number) => monday + dayIdx * D + h * H + m * 60_000;
    add({ id: `rep-${w}`, projectId: "caffe-monte", agent: "support-agent", at: at(0, 9, 0), minutes: 30,
      title: L(lang, "Report vendite del lunedì", "Monday sales report"), repeat: L(lang, "Ogni lunedì alle 9:00", "Every Monday at 9:00"),
      instructions: L(lang, "Vendite, ticket e carrelli della settimana, con 3 suggerimenti.", "Sales, tickets and carts for the week, with 3 suggestions.") });
    add({ id: `inv-${w}`, projectId: "caffe-monte", agent: "order-shipping-manager", at: at(4, 8, 0), minutes: 45,
      title: L(lang, "Controllo inventario settimanale", "Weekly inventory check"), repeat: L(lang, "Ogni venerdì alle 8:00", "Every Friday at 8:00"),
      instructions: L(lang, "Segnala i prodotti sotto le 20 unità e prepara l'ordine al torrefattore.", "Flag products below 20 units and draft the order for the roaster.") });
    add({ id: `post-tue-${w}`, projectId: "caffe-monte", agent: "social-media-agent", at: at(1, 12, 30), minutes: 15,
      title: L(lang, "Post Instagram: ricetta della settimana", "Instagram post: recipe of the week"), repeat: L(lang, "Ogni martedì alle 12:30", "Every Tuesday at 12:30"),
      instructions: L(lang, "Carosello di 5 slide, tono caldo, chiudi con il link in bio.", "5-slide carousel, warm tone, end with the link in bio.") });
    add({ id: `post-thu-${w}`, projectId: "caffe-monte", agent: "social-media-agent", at: at(3, 12, 30), minutes: 15,
      title: L(lang, "Post Instagram: dietro le quinte della tostatura", "Instagram post: behind the roast"), repeat: L(lang, "Ogni giovedì alle 12:30", "Every Thursday at 12:30"),
      instructions: L(lang, "Video breve dal laboratorio, sottotitoli in italiano.", "Short video from the lab, with subtitles.") });
    add({ id: `remind-${w}`, projectId: "fisio-lab", agent: "calendar-booking", at: at(0, 18, 0), minutes: 20,
      title: L(lang, "Promemoria appuntamenti della settimana", "Reminders for the week's appointments"), repeat: L(lang, "Ogni lunedì alle 18:00", "Every Monday at 18:00"),
      instructions: L(lang, "WhatsApp a tutti i pazienti con seduta nei prossimi 7 giorni.", "WhatsApp every patient with a session in the next 7 days.") });
  }
  // Azioni singole.
  add({ id: "cart-24h", projectId: "caffe-monte", agent: "cart-recovery-agent", at: now + 22 * H, minutes: 15,
    title: L(lang, "Follow-up carrello di Giulia R. (dopo 24h)", "Follow-up on Giulia R.'s cart (after 24h)"),
    instructions: L(lang, "Secondo promemoria con 10% di sconto se il carrello è ancora aperto.", "Second reminder with 10% off if the cart is still open.") });
  add({ id: "cart-24h-b", projectId: "caffe-monte", agent: "cart-recovery-agent", at: now + 5 * H, minutes: 15,
    title: L(lang, "Follow-up carrello di Davide P. (dopo 24h)", "Follow-up on Davide P.'s cart (after 24h)"),
    instructions: L(lang, "Secondo promemoria con 10% di sconto.", "Second reminder with 10% off.") });
  add({ id: "newsletter", projectId: "caffe-monte", agent: "social-media-agent", at: atToday(now, 10, 0, 6), minutes: 30,
    title: L(lang, "Campagna email: miscela di Natale", "Email campaign: Christmas blend"),
    instructions: L(lang, "Invia a tutti gli iscritti, oggetto da testare A/B.", "Send to all subscribers, A/B test the subject.") });
  add({ id: "site-review", projectId: "caffe-monte", agent: "web-store-architect", at: atToday(now, 15, 0, 2), minutes: 60,
    title: L(lang, "Analisi conversioni del sito", "Website conversion review"),
    instructions: L(lang, "Confronta la home attuale con la versione precedente e proponi una modifica.", "Compare the current home with the previous version and suggest one change.") });
  add({ id: "review-ask", projectId: "fisio-lab", agent: "reviews-agent", at: atToday(now, 11, 0, 1), minutes: 15,
    title: L(lang, "Richiesta recensioni: pazienti dimessi", "Review requests: discharged patients"),
    instructions: L(lang, "Chiedi una recensione su Google ai 4 pazienti che hanno finito il ciclo.", "Ask the 4 patients who finished their course for a Google review.") });
  return out;
}

export function siteContent(lang: Lang, project: Project): SiteContent {
  if (project.id === "fisio-lab") {
    return {
      brand: project.name,
      hero: [
        [L(lang, "Torna a muoverti senza dolore", "Move again without pain"), L(lang, "Fisioterapia su misura a Milano, con il primo appuntamento entro 48 ore.", "Tailored physiotherapy in Milan, first appointment within 48 hours.")],
        [L(lang, "Il tuo corpo, seguito da chi lo conosce", "Your body, cared for by people who know it"), L(lang, "Valutazione completa, piano personale, risultati misurabili.", "Full assessment, personal plan, measurable results.")],
      ],
      cta: L(lang, "Prenota la prima visita", "Book your first visit"),
      benefits: [
        [L(lang, "Prima visita in 48 ore", "First visit in 48 hours"), L(lang, "Niente liste d'attesa infinite.", "No endless waiting lists.")],
        [L(lang, "Piano scritto per te", "A plan written for you"), L(lang, "Esercizi e obiettivi settimana per settimana.", "Exercises and goals week by week.")],
        [L(lang, "Promemoria su WhatsApp", "Reminders on WhatsApp"), L(lang, "Non perdi più una seduta.", "Never miss a session.")],
      ],
      products: [[L(lang, "Valutazione posturale", "Posture assessment"), "€60"], [L(lang, "Seduta di fisioterapia", "Physiotherapy session"), "€55"], [L(lang, "Pacchetto 5 sedute", "5-session pack"), "€250"]],
      reviews: [["Luca F.", L(lang, "Dopo 4 sedute corro di nuovo. Orari precisi e spiegazioni chiare.", "After 4 sessions I'm running again. On time and clear explanations.")], ["Sara P.", L(lang, "Prenotare è facilissimo, ti scrivono loro su WhatsApp.", "Booking is so easy, they message you on WhatsApp.")], ["Giorgio V.", L(lang, "Finalmente qualcuno che ascolta.", "Finally someone who listens.")]],
      faq: [[L(lang, "Serve la prescrizione del medico?", "Do I need a doctor's referral?"), L(lang, "No, per la prima visita no.", "No, not for the first visit.")], [L(lang, "Quanto dura una seduta?", "How long is a session?"), L(lang, "50 minuti.", "50 minutes.")]],
      lead: [L(lang, "Non sai da dove partire?", "Not sure where to start?"), L(lang, "Lasciaci il tuo numero: ti richiamiamo entro oggi.", "Leave your number: we'll call you back today.")],
    };
  }
  if (project.id !== "caffe-monte") {
    // Progetto nuovo: testi generici costruiti dal nome, da affinare in chat.
    const n = project.name;
    return {
      brand: n,
      hero: [
        [n, L(lang, "Raccontiamo in una riga cosa fai e per chi: il resto lo scriviamo insieme.", "One line on what you do and who it's for: we'll write the rest together.")],
        [L(lang, `${n}, fatto bene`, `${n}, done right`), L(lang, "Una promessa chiara, una prova concreta, un invito all'azione.", "A clear promise, real proof, one call to action.")],
      ],
      cta: L(lang, "Contattaci", "Get in touch"),
      benefits: [
        [L(lang, "Risposte veloci", "Fast replies"), L(lang, "Ti rispondiamo entro un'ora.", "We reply within an hour.")],
        [L(lang, "Su misura", "Tailored"), L(lang, "Ogni cliente ha il suo percorso.", "Every customer gets their own path.")],
        [L(lang, "Trasparenza", "Transparency"), L(lang, "Prezzi chiari, niente sorprese.", "Clear prices, no surprises.")],
      ],
      products: [[L(lang, "Servizio base", "Basic service"), "€49"], [L(lang, "Servizio completo", "Full service"), "€99"], [L(lang, "Su richiesta", "On request"), "—"]],
      reviews: [["Anna", L(lang, "Seri e veloci.", "Reliable and quick.")], ["Marco", L(lang, "Consigliatissimi.", "Highly recommended.")], ["Sara", L(lang, "Tornerò di sicuro.", "I'll be back for sure.")]],
      faq: [[L(lang, "Come vi contatto?", "How do I reach you?"), L(lang, "Dal modulo qui sotto o su WhatsApp.", "Through the form below or on WhatsApp.")]],
      lead: [L(lang, "Parliamone", "Let's talk"), L(lang, "Lasciaci la tua email: ti scriviamo entro oggi.", "Leave your email: we'll write back today.")],
    };
  }
  return {
    brand: project.name,
    hero: [
      [L(lang, "Caffè tostato lunedì, nella tua tazza giovedì", "Roasted on Monday, in your cup by Thursday"), L(lang, "Miscele di specialità da piccoli produttori, tostate in piccoli lotti ogni settimana.", "Specialty blends from small farms, roasted in small batches every week.")],
      [L(lang, "Il caffè buono non ha bisogno di zucchero", "Good coffee doesn't need sugar"), L(lang, "Tre origini, una tostatura chiara, spedizione gratuita sopra i €35.", "Three origins, a light roast, free shipping over €35.")],
    ],
    cta: L(lang, "Scopri le miscele", "Discover the blends"),
    benefits: [
      [L(lang, "Tostato ogni settimana", "Roasted every week"), L(lang, "Spediamo solo caffè con meno di 7 giorni.", "We only ship coffee less than 7 days old.")],
      [L(lang, "Origine tracciata", "Traceable origin"), L(lang, "Per ogni sacco sai fattoria, altitudine e raccolto.", "For every bag you know the farm, altitude and harvest.")],
      [L(lang, "Macinato per la tua moka", "Ground for your brewer"), L(lang, "Moka, espresso o filtro: scegli tu.", "Moka, espresso or filter: you choose.")],
    ],
    products: [["Miscela Etiopia 250 g", "€14,90"], ["Miscela Brasile 500 g", "€22,00"], [L(lang, "Macinino manuale", "Hand grinder"), "€39,00"]],
    reviews: [["Giulia R.", L(lang, "Si sente la differenza dal primo sorso.", "You can taste the difference from the first sip.")], ["Marco B.", L(lang, "Arrivato in due giorni, profumo incredibile.", "Arrived in two days, incredible aroma.")], ["Elena S.", L(lang, "Ho regalato l'abbonamento a mio padre: lo adora.", "I gave my dad the subscription: he loves it.")]],
    faq: [[L(lang, "Che macinatura scelgo per la moka?", "Which grind for a moka pot?"), L(lang, "Media-fine: la indichiamo noi in fase d'ordine.", "Medium-fine: we suggest it when you order.")], [L(lang, "Quanto costa la spedizione?", "How much is shipping?"), L(lang, "Gratis sopra i €35, altrimenti €4,90.", "Free over €35, otherwise €4.90.")]],
    lead: [L(lang, "10% sul primo ordine", "10% off your first order"), L(lang, "Iscriviti: una mail al mese, con la tostatura del mese.", "Sign up: one email a month, with the roast of the month.")],
  };
}

export const INITIAL_SITE: SiteSpec = { style: "bold", heroVariant: 0, sections: ["hero", "benefits", "products", "lead", "footer"] };
