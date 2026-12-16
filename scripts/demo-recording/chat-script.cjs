// Scripted replies for the chat demo, per locale: the support agent reads
// today's customer emails, checks the calendar and drafts replies for approval.
const table = {
  it: "Oggi sono arrivate 3 email di clienti:\n\n| Cliente | Richiesta | Cosa ho preparato |\n|---|---|---|\n| Marco Rinaldi | Preventivo per un corso di formazione | Bozza di preventivo |\n| Elena Conti | Appuntamento la prossima settimana | Proposta per giovedì alle 10:00 |\n| Paolo Greco | Fattura di novembre | Risposta con la fattura allegata |\n\n",
  en: "3 customer emails came in today:\n\n| Customer | Request | What I prepared |\n|---|---|---|\n| Marco Rinaldi | Quote for a training course | Draft quote |\n| Elena Conti | Meeting next week | Offered Thursday at 10:00 |\n| Paolo Greco | November invoice | Reply with the invoice attached |\n\n",
};
const close = {
  it: "Le tre risposte sono pronte in bozza, con il tono del tuo studio. **Le invio io o vuoi rivederle prima?**",
  en: "All three replies are ready as drafts, in your studio's tone. **Shall I send them, or do you want to review them first?**",
};
const intro = { it: "Leggo le email arrivate oggi.\n\n", en: "Reading today's emails.\n\n" };
const make = (l) => [
  { wait: 450, text: intro[l] },
  { wait: 100, event: { type: "tool_start", toolName: "list_emails", toolInput: { query: "newer_than:1d" } } },
  { wait: 1300, event: { type: "tool_done", toolName: "list_emails" } },
  { wait: 150, event: { type: "tool_start", toolName: "calendar_search_availability", toolInput: { week: "next" } } },
  { wait: 1100, event: { type: "tool_done", toolName: "calendar_search_availability" } },
  { wait: 200, text: table[l] },
  { wait: 150, text: close[l] },
];
module.exports = { it: make("it"), en: make("en") };
