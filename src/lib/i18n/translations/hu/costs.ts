import type { CostsCopy } from "../../costs";

const copy: CostsCopy = {
  title: "Költségek és használat",
  subtitle: "Mennyit használnak az ügynökeid ebben a hónapban, és mennyi maradt a csomagodból.",
  planTitle: "A csomag kerete",
  noPlan: "Nincs aktív csomagod: az ingyenes keretet használod.",
  tokensOf: "{used} / {limit} token",
  renews: "Megújul: {date}",
  manage: "Előfizetés kezelése",
  byAgentTitle: "Használat ügynökönként",
  byAgentHint: "Aktuális hónap. A kreditek az automatikus futásokra vonatkoznak (1 kredit = 1000 token).",
  agent: "Ügynök",
  runs: "Futások",
  tokens: "Tokenek",
  credits: "Kreditek",
  generalAssistant: "Általános asszisztens",
  recentTitle: "Legutóbbi futások",
  date: "Dátum",
  trigger: "Forrás",
  triggers: { chat: "Csevegés", manual: "Csevegés vagy kézi", schedule: "Automatizálás", delegation: "Átadás" },
  status: "Állapot",
  none: "Ebben a hónapban nem volt futás.",
  limitsHint: "Ha korlátoznád egy ügynök költését, állítsd be a futásonkénti keretét az ügynök beállításaiban.",
  open: "Megnyitás",
};

export default copy;
