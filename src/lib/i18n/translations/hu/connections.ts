import type { ConnectionsCopy } from "../../connections";

const copy: ConnectionsCopy = {
  metaTitle: "Kapcsolatok",
  title: "Kapcsolatok",
  subtitle:
    "Minden alkalmazás, amelyet az ügynökeid használhatnak, egy helyen. A tokenek a szerveren maradnak, és soha nem jutnak el a böngészőbe.",
  appsTitle: "Alkalmazások és szolgáltatások",
  appsSubtitle: "Shopify, Google, Microsoft, Stripe, Notion, Slack és a többi beépített integráció.",
  mcpTitle: "MCP-szerverek",
  mcpSubtitle: "Csatlakoztass külső alkalmazásokat MCP-szervereken keresztül, és válaszd ki, mely eszközöket használhatják az ügynökeid.",
  jumpApps: "Alkalmazások és szolgáltatások",
  jumpMcp: "MCP-szerverek",
  progressNone: "Kezdd az elsővel: válassz alább egy alkalmazást, és kattints a Csatlakoztatás gombra. 2 perc, kódolás nélkül.",
  progressSome: "{connected} / {total} csatlakoztatva",
  progressAll: "Minden csatlakoztatva: próbáld ki az ügynökeidet a csevegésben.",
  statusConnected: "Sikeres csatlakozás.",
  statusDisconnected: "Alkalmazás leválasztva.",
  statusPending: "A jóváhagyás megérkezett: a hozzáférési adatok úton vannak. Frissíts egy pillanat múlva.",
  statusError: "A csatlakozás nem sikerült.",
};

export default copy;
