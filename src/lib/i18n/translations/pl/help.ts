import type { HelpCopy } from "../../help";

const copy: HelpCopy = {
  badge: "Centrum pomocy i dokumentacja",
  title: "Jak możemy Ci dziś pomóc?",
  subtitle:
    "Znajdź krótkie przewodniki i odpowiedzi na najczęstsze pytania lub skontaktuj się bezpośrednio z naszym zespołem.",
  searchPlaceholder: "Szukaj tematu, integracji, kredytów...",
  clear: "Wyczyść",
  faqTitle: "Najczęstsze pytania",
  faqSubtitle: "Odpowiedzi na pytania, które słyszymy najczęściej",
  filteredBy: "Filtr: {category}",
  showAll: "Pokaż wszystkie",
  noResults: "Brak wyników",
  noResultsHint: "Spróbuj innego hasła lub przejrzyj kategorie powyżej.",
  contactTitle: "Nie udało się znaleźć odpowiedzi?",
  contactText:
    "Napisz do nas: w sprawach konfiguracji, problemów technicznych i pytań handlowych odpowiadamy w ciągu jednego dnia roboczego.",
  contactCta: "Skontaktuj się z pomocą",
  plansCta: "Zobacz plany",
  categories: {
    "getting-started": {
      title: "Pierwsze kroki",
      desc: "Krótki przewodnik, który pomoże Ci zacząć korzystać z AgentCloud i skonfigurować przestrzeń roboczą.",
    },
    agents: {
      title: "Agenci AI",
      desc: "Personalizacja, instrukcje, autonomia i zarządzanie agentami.",
    },
    integrations: {
      title: "Integracje",
      desc: "Połącz Shopify, Google, Slack, HubSpot i inne obsługiwane narzędzia.",
    },
    credits: {
      title: "Plany i kredyty",
      desc: "Rozliczenia, zmiana planu na wyższy, zużycie kredytów i zarządzanie subskrypcją.",
    },
    api: {
      title: "API i programiści",
      desc: "Co jest dostępne już dziś i jak poprosić o integrację na zamówienie.",
    },
    security: {
      title: "Bezpieczeństwo i prywatność",
      desc: "Ochrona danych, GDPR, zarządzanie dostępem i szyfrowanie.",
    },
  },
  faqs: [
    {
      category: "getting-started",
      q: "Czym jest AgentCloud i jak działa?",
      a: "AgentCloud to platforma gotowych do użycia agentów AI do sprzedaży, obsługi klienta, marketingu i operacji. Każdy agent specjalizuje się w konkretnych zadaniach i łączy się z narzędziami, których już używasz, takimi jak Shopify, Gmail, Google Calendar, Slack i HubSpot.",
    },
    {
      category: "getting-started",
      q: "Jak aktywować pierwszego agenta?",
      a: "Utwórz konto, wybierz agenta z katalogu, połącz potrzebne integracje i przejdź przez konfigurację krok po kroku. Nie trzeba pisać kodu: sklep połączysz w około 5 minut, a agent od razu zaczyna działać.",
    },
    {
      category: "agents",
      q: "Jak dostosować instrukcje i autonomię?",
      a: "Na stronie agenta i w ustawieniach możesz określić instrukcje, ton i autonomię. Działania zmieniające dane mogą wymagać Twojego zatwierdzenia przed wykonaniem.",
    },
    {
      category: "agents",
      q: "Czy może przeanalizować konkurencję i znaleźć mi nowych klientów?",
      a: "Tak. Research Agent bada w sieci konkurentów z Twojej niszy: ceny, usługi i opinie, ze źródłem przy każdej liczbie. Może też wyszukać potencjalnych klientów i małe firmy z tej samej niszy do współpracy i przekazać Ci listę ze źródłami. To Ty decydujesz, z kim się skontaktować, i samodzielnie wysyłasz wiadomość.",
    },
    {
      category: "integrations",
      q: "Jak połączyć Shopify lub konto Google?",
      a: "Przejdź do Integracji, wybierz dostawcę i autoryzuj dostęp przez OAuth. Każde połączenie jest szyfrowane i można je odwołać jednym kliknięciem. Aktualną listę i status znajdziesz na stronie Integracje.",
    },
    {
      category: "credits",
      q: "Jak działają kredyty?",
      a: "Płatne plany obejmują miesięczną pulę kredytów, a plan Free to 7-dniowy okres próbny z 1000 kredytów wspólnych dla wszystkich agentów. Po okresie próbnym zostajesz w planie Free z asystentem, 5 wiadomości dziennie. W menu konta możesz sprawdzić pozostałe kredyty, przejść na wyższy plan lub kupić pakiet.",
    },
    {
      category: "security",
      q: "Czy moje dane i rozmowy są chronione?",
      a: "Tak: ruch jest szyfrowany, każde konto widzi tylko własne dane, a połączenia można odwołać. Dane nie są używane do trenowania publicznych modeli. Szczegóły znajdziesz w Polityce prywatności i Warunkach.",
    },
    {
      category: "api",
      q: "Czy mogę zintegrować AgentCloud przez API lub webhooki?",
      a: "Dostęp do API i webhooki nie są jeszcze dostępne dla wszystkich. Jeśli potrzebujesz integracji na zamówienie, napisz do nas przez formularz: omówimy ją razem.",
    },
  ],
};

export default copy;
