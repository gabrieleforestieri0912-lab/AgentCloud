import type { ConnectionsCopy } from "../../connections";

const copy: ConnectionsCopy = {
  metaTitle: "Połączenia",
  title: "Połączenia",
  subtitle:
    "Wszystkie aplikacje, z których mogą korzystać Twoi agenci, w jednym miejscu. Tokeny pozostają na serwerze i nigdy nie trafiają do przeglądarki.",
  appsTitle: "Aplikacje i usługi",
  appsSubtitle: "Shopify, Google, Microsoft, Stripe, Notion, Slack i inne wbudowane integracje.",
  mcpTitle: "Serwery MCP",
  mcpSubtitle: "Połącz zewnętrzne aplikacje przez serwery MCP i wybierz, z których narzędzi mogą korzystać Twoi agenci.",
  jumpApps: "Aplikacje i usługi",
  jumpMcp: "Serwery MCP",
  progressNone: "Zacznij od pierwszej: wybierz aplikację poniżej i kliknij „Połącz”. Zajmie to 2 minuty, bez kodu.",
  progressSome: "Połączono {connected} z {total}",
  progressAll: "Wszystko połączone: wypróbuj swoich agentów na czacie.",
  statusConnected: "Połączenie udane.",
  statusDisconnected: "Aplikacja odłączona.",
  statusPending: "Zgoda otrzymana: dane dostępowe są w drodze. Odśwież za chwilę.",
  statusError: "Nie udało się nawiązać połączenia.",
};

export default copy;
