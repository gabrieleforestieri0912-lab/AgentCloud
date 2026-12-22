import type { FeatureDetailContent, FeatureSlug } from "../../featureDetails";

const copy: Record<FeatureSlug, FeatureDetailContent> = {
  agents: {
    metaTitle: "Agenci AI gotowi do pracy",
    metaDescription:
      "Agenci AI skonfigurowani do e-commerce, leadów, wsparcia i marketingu: jasne ceny, integracje w cenie i 14-dniowy bezpłatny okres próbny.",
    badge: "Agenci",
    titleA: "Agenci AI",
    titleB: "gotowi do pracy",
    subtitle:
      "To nie ogólne modele, które trzeba szkolić, lecz agenci skonfigurowani do konkretnej pracy: z integracjami, jasnymi cenami i konfiguracją krok po kroku.",
    intro:
      "W katalogu znajdziesz wyspecjalizowanych agentów — do e-commerce, pozyskiwania leadów, wsparcia, marketingu i danych — a strona każdego z nich mówi, co potrafi, z jakich narzędzi korzysta i ile kosztuje miesięcznie. Wybierz agenta, aktywuj go i zacznij: nie musisz przygotowywać żadnej infrastruktury.",
    homeLink: "Powrót do strony głównej",
    benefitsTitle: "Dlaczego działamy właśnie tak",
    benefits: [
      {
        title: "Przejrzyste ceny",
        text: "Na każdej stronie widzisz miesięczny koszt, kategorię i prawdziwe zastosowania, zanim cokolwiek aktywujesz.",
      },
      {
        title: "Konfiguracja krok po kroku",
        text: "Wybierz agenta, połącz narzędzia i przejdź przez kolejne kroki, bez pisania kodu.",
      },
      {
        title: "14 dni bezpłatnie",
        text: "14-dniowy okres próbny ze wszystkimi funkcjami i 1000 kredytów, bez karty kredytowej.",
      },
      {
        title: "Tylko to, czego potrzebujesz",
        text: "Każdy agent ma osobną subskrypcję: aktywuj tych, z których korzystasz, i anuluj, kiedy chcesz.",
      },
    ],
    stepsTitle: "Jak zacząć",
    steps: [
      {
        title: "Wybierz agenta",
        text: "Przejrzyj katalog i otwórz stronę agenta: co robi, z jakich integracji korzysta i ile kosztuje.",
      },
      {
        title: "Połącz swoje narzędzia",
        text: "Gmail, Calendar, Shopify i pozostałe łączysz przez bezpieczne logowanie, bez kopiowania kluczy.",
      },
      {
        title: "Przekaż pracę",
        text: "Napisz na czacie, czego potrzebujesz, a agent się tym zajmie i pokaże, co zrobił, a co wymaga Twojego zatwierdzenia.",
      },
    ],
    highlightsTitle: "W skrócie",
    relatedTitle: "Inne możliwości",
    ctaTitle: "Znajdź właściwego agenta",
    ctaText:
      "Katalog jest publiczny: przed aktywacją możesz przeczytać każdą stronę, razem z cenami i integracjami.",
    ctaLabel: "Przeglądaj agentów",
    ctaHref: "/agents",
  },
  integrations: {
    metaTitle: "Integracje w 2 kliknięcia",
    metaDescription:
      "Połącz Shopify, Gmail, Calendar, Slack i HubSpot ze swoimi agentami AgentCloud: zgoda OAuth, szyfrowane tokeny i żadnych kluczy do wklejania.",
    badge: "Integracje",
    titleA: "Twoje narzędzia",
    titleB: "połączone w 2 kliknięcia",
    subtitle:
      "Shopify, Gmail, Calendar, Slack, HubSpot i nie tylko: agent pracuje na Twoich narzędziach, z bezpiecznym dostępem i bez wklejania kluczy.",
    intro:
      "Agent zamknięty w czacie na niewiele się przyda. Dopiero integracje pozwalają mu działać: odczytuje zamówienia, umawia spotkania, wysyła e-maile i aktualizuje kontakty. Połączenie to zwykła autoryzacja: udzielasz zgody raz i cofasz ją, kiedy chcesz.",
    homeLink: "Powrót do strony głównej",
    benefitsTitle: "Jak to działa",
    benefits: [
      {
        title: "Połączenie w 2 kliknięcia",
        text: "Bez kopiowania kluczy API: autoryzujesz dostęp u dostawcy i wracasz do pracy.",
      },
      {
        title: "Chronione dane dostępowe",
        text: "Tokeny pozostają zaszyfrowane, a agent widzi tylko to, co jest potrzebne do wykonania danego działania.",
      },
      {
        title: "Status zawsze na widoku",
        text: "W panelu widzisz, które narzędzia są połączone, a które wymagają ponownej autoryzacji.",
      },
      {
        title: "Rosnący katalog",
        text: "Stale dodajemy nowe integracje, a te, które nie są jeszcze dostępne, są wyraźnie oznaczone.",
      },
    ],
    stepsTitle: "Jak połączyć narzędzie",
    steps: [
      {
        title: "Wybierz narzędzie",
        text: "Na stronie agenta lub w sekcji integracji.",
      },
      {
        title: "Autoryzuj dostęp",
        text: "Dostawca otwiera własny ekran zgody: nie przekazujesz nam żadnego hasła.",
      },
      {
        title: "Korzystaj na czacie",
        text: "Od tej chwili agent może działać w tym narzędziu, gdy tylko go o to poprosisz.",
      },
    ],
    highlightsTitle: "W skrócie",
    relatedTitle: "Inne możliwości",
    ctaTitle: "Zobacz pełny katalog",
    ctaText:
      "Sprawdź, które integracje już działają, które są w drodze i który agent z nich korzysta.",
    ctaLabel: "Zobacz integracje",
    ctaHref: "/integrations",
  },
  chat: {
    metaTitle: "Czat, który naprawdę działa za Ciebie",
    metaDescription:
      "Czat AgentCloud nie kończy na odpowiedziach: znajduje produkty, tworzy linki do koszyka, umawia spotkania, wysyła e-maile i generuje pliki, za Twoją zgodą.",
    badge: "Czat",
    titleA: "Czat, który",
    titleB: "naprawdę działa za Ciebie",
    subtitle:
      "Nie tylko odpowiedzi: agent znajduje produkty, tworzy linki do koszyka, umawia spotkania, wysyła e-maile i generuje pliki.",
    intro:
      "Czat to Twoje centrum dowodzenia. Napisz zwykłym językiem, czego potrzebujesz: agent zaplanuje kroki, użyje połączonych narzędzi i pokaże Ci wynik. Najbardziej wrażliwe działania rozpoczną się dopiero po Twoim potwierdzeniu.",
    homeLink: "Powrót do strony głównej",
    benefitsTitle: "Czym różni się od chatbota",
    benefits: [
      {
        title: "Prawdziwe działania",
        text: "Koszyk, zamówienia, e-maile, kalendarz i gotowe pliki: na tekście się nie kończy.",
      },
      {
        title: "Załączniki i głos",
        text: "Dołącz obrazy lub pliki albo podyktuj wiadomość i sprawdź wszystko przed wysłaniem.",
      },
      {
        title: "Gotowe materiały",
        text: "Podgląd utworzonych dokumentów i plików, które pobierzesz, gdy będą Ci potrzebne.",
      },
      {
        title: "Decyzja po stronie człowieka",
        text: "Wrażliwe operacje rozpoczynają się dopiero po Twojej wyraźnej zgodzie.",
      },
    ],
    stepsTitle: "Jak z niego korzystać",
    steps: [
      {
        title: "Opisz cel",
        text: "Zwykłym językiem, tak jak komuś z zespołu.",
      },
      {
        title: "Agent planuje",
        text: "Dzieli pracę na kroki i korzysta z dostępnych integracji.",
      },
      {
        title: "Sprawdzasz i zatwierdzasz",
        text: "Zobacz, co zrobił, skoryguj kierunek i zatwierdź działania, które tego wymagają.",
      },
    ],
    highlightsTitle: "W skrócie",
    relatedTitle: "Inne możliwości",
    ctaTitle: "Wypróbuj czat",
    ctaText:
      "W 14-dniowym bezpłatnym okresie próbnym masz 1000 kredytów na wszystkich agentów: wystarczy, by zobaczyć, jak to działa.",
    ctaLabel: "Otwórz czat",
    ctaHref: "/chat",
  },
  dashboard: {
    metaTitle: "Panel, raporty i eksport",
    metaDescription:
      "Panel AgentCloud: aktywność agentów, miesięczne zużycie, status integracji i subskrypcje, z eksportem raportów do PDF i Excela.",
    badge: "Panel",
    titleA: "Wszystko pod kontrolą",
    titleB: "na jednym ekranie",
    subtitle:
      "Aktywni agenci, wykonana praca, zużycie i subskrypcje: w panelu masz wszystko, czego potrzebujesz do podejmowania decyzji.",
    intro:
      "Gdy agenci pracują, chcesz mieć na to wgląd: co zrobili, ile zużyli i co jest połączone. Tutaj też zarządzasz subskrypcjami i pobierasz raporty w formacie PDF i Excel.",
    homeLink: "Powrót do strony głównej",
    benefitsTitle: "Co tu znajdziesz",
    benefits: [
      {
        title: "Historia i aktywność",
        text: "Sprawdź, co i kiedy zrobił każdy agent, bez przekopywania się przez rozmowy.",
      },
      {
        title: "Raporty do eksportu",
        text: "Eksportuj dane do PDF i Excela, aby je udostępnić lub zachować w dokumentacji.",
      },
      {
        title: "Zużycie i limity",
        text: "Miesięczne zużycie i limit planu zawsze na widoku, z ostrzeżeniem, zanim go osiągniesz.",
      },
      {
        title: "Subskrypcje w jednym miejscu",
        text: "Aktywuj, wstrzymuj i anuluj poszczególnych agentów na tym samym ekranie.",
      },
    ],
    stepsTitle: "Trzy sekcje",
    steps: [
      {
        title: "Przegląd",
        text: "Aktywni agenci, ostatnia aktywność i status połączeń.",
      },
      {
        title: "Raporty",
        text: "Zużycie i wyniki w czasie, z eksportem do PDF i Excela.",
      },
      {
        title: "Subskrypcje",
        text: "Aktywne plany, odnowienia i metoda płatności, z dostępem do portalu rozliczeń.",
      },
    ],
    highlightsTitle: "W skrócie",
    relatedTitle: "Inne możliwości",
    ctaTitle: "Otwórz panel",
    ctaText:
      "Nie masz jeszcze konta? Załóż je i aktywuj pierwszego agenta w kilka minut.",
    ctaLabel: "Przejdź do panelu",
    ctaHref: "/dashboard",
  },
  "agents-autonomous": {
    metaTitle: "Autonomiczni agenci: pracują także pod Twoją nieobecność",
    metaDescription:
      "AgentCloud działa samodzielnie: ustalasz godziny i zadania, a agent pracuje w tle, prosi o zatwierdzenie tam, gdzie trzeba, i pozwala odtworzyć każde działanie krok po kroku.",
    badge: "Autonomia",
    titleA: "Agenci, którzy pracują",
    titleB: "także bez Ciebie",
    subtitle:
      "Harmonogramy, praca w tle, zatwierdzanie poszczególnych działań i odtwarzanie krok po kroku: delegowanie, które nie kończy się na czacie.",
    intro:
      "Do tej pory agent pracował tylko podczas rozmowy na czacie. Teraz to Ty decydujesz, jak daleko może się posunąć: przekazujesz mu plan, a on wykonuje go o wybranych porach, pokazuje każde działanie wraz z poziomem autonomii i zatrzymuje się z pytaniem wszędzie tam, gdzie decyzja o realnych skutkach należy do Ciebie. A gdy coś pójdzie nie tak, dzięki odtwarzaniu prześledzisz całe uruchomienie jeszcze raz, krok po kroku.",
    homeLink: "Powrót do strony głównej",
    benefitsTitle: "Co się zmienia",
    benefits: [
      {
        title: "Pracuje według Twojego harmonogramu",
        text: "Co godzinę lub codziennie: agent wykonuje Twoje instrukcje w wybranej strefie czasowej i sam uwzględnia zmianę czasu.",
      },
      {
        title: "Poziomy autonomii L0–L3",
        text: "L0 obserwuje, L1 proponuje, L2 działa i powiadamia, L3 jest autonomiczny w ramach budżetu: poziom zawsze wybierasz Ty, nigdy system.",
      },
      {
        title: "Zatwierdzanie tam, gdzie to ważne",
        text: "Działania o realnych skutkach — e-maile, zamówienia, faktury — przechodzą przez Ciebie: zatwierdź propozycję, edytuj ją lub odrzuć.",
      },
      {
        title: "Pełne odtwarzanie",
        text: "Każde uruchomienie zostaje w dzienniku: przejdź przez oś czasu krok po kroku i sprawdź dokładną liczbę zużytych tokenów i kredytów.",
      },
    ],
    stepsTitle: "Jak to działa",
    steps: [
      {
        title: "Utwórz harmonogram",
        text: "Wybierz agenta, wpisz instrukcje i ustaw kalendarz (gotowy lub zaawansowany cron): od razu zobaczysz 5 najbliższych uruchomień.",
      },
      {
        title: "Ustaw autonomię",
        text: "Domyślnie odczyt jest swobodny, a zapis wymaga zatwierdzenia. Po 10 zatwierdzeniach z rzędu bez poprawek system zaproponuje przejście na L2 — ale decyzja zawsze należy do Ciebie.",
      },
      {
        title: "Obserwuj, a potem odtwórz",
        text: "Mission Control pokazuje status uruchomień na żywo, a odtwarzanie pozwala później przejść przez każdy krok.",
      },
    ],
    highlightsTitle: "W skrócie",
    relatedTitle: "Inne możliwości",
    ctaTitle: "Wypróbuj autonomię",
    ctaText:
      "Aktywuj agenta, utwórz pierwszy harmonogram i od razu go przetestuj, uruchamiając go ręcznie.",
    ctaLabel: "Przejdź do agentów",
    ctaHref: "/agents",
  },
};

export default copy;
