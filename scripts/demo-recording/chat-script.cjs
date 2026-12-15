// Scripted replies for the chat demo, per locale.
const table = {
  it: "Ecco i più venduti degli ultimi 7 giorni:\n\n| Prodotto | Pezzi | Incasso |\n|---|---:|---:|\n| Essential Hoodie | 42 | € 2.478 |\n| Basic Tee | 31 | € 744 |\n| Logo Cap | 19 | € 361 |\n\n",
  en: "Here are your best sellers from the last 7 days:\n\n| Product | Units | Revenue |\n|---|---:|---:|\n| Essential Hoodie | 42 | €2,478 |\n| Basic Tee | 31 | €744 |\n| Logo Cap | 19 | €361 |\n\n",
};
const link = {
  it: "Link al carrello pronto per **Essential Hoodie** (taglia M): [atelier-lume.myshopify.com/cart/44718:1](https://atelier-lume.myshopify.com/cart/44718:1)\n\nVuoi che lo mandi a un cliente via email?",
  en: "Cart link ready for **Essential Hoodie** (size M): [atelier-lume.myshopify.com/cart/44718:1](https://atelier-lume.myshopify.com/cart/44718:1)\n\nWant me to email it to a customer?",
};
const intro = { it: "Controllo le vendite degli ultimi 7 giorni.\n\n", en: "Checking the last 7 days of sales.\n\n" };
const make = (l) => [
  { wait: 450, text: intro[l] },
  { wait: 100, event: { type: "tool_start", toolName: "shopify_get_analytics", toolInput: { period: "7d" } } },
  { wait: 1300, event: { type: "tool_done", toolName: "shopify_get_analytics" } },
  { wait: 200, text: table[l] },
  { wait: 200, event: { type: "tool_start", toolName: "shopify_build_cart_url", toolInput: { product: "Essential Hoodie", quantity: 1 } } },
  { wait: 1100, event: { type: "tool_done", toolName: "shopify_build_cart_url" } },
  { wait: 150, text: link[l] },
];
module.exports = { it: make("it"), en: make("en") };
