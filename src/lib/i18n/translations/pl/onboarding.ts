import type { OnboardingCopy } from "../../onboarding";

/** Accusativo di "godzina": 1 godzinę, 2-4 godziny, 5+ godzin. */
function hoursWord(n: number): string {
  if (n === 1) return "godzinę";
  if (!Number.isInteger(n)) return "godziny";
  const last = n % 10;
  const lastTwo = n % 100;
  return last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? "godziny" : "godzin";
}

const copy: OnboardingCopy = {
  meta: {
    title: "Konfiguracja · AgentCloud",
    privacy: "Te odpowiedzi służą tylko do przygotowania Twoich agentów. Możesz je zmienić lub usunąć w każdej chwili w Ustawieniach.",
  },
  nav: {
    skip: "Pomiń, rozejrzę się samodzielnie",
    defer: "Później",
    back: "Wstecz",
    next: "Dalej",
    stepOf: (step: number, total: number) => `Krok ${step} z ${total}`,
    saveError: "Nic nie przepadło: zapiszemy, gdy tylko wróci połączenie.",
    skipToContent: "Przejdź do treści",
  },
  steps: {
    labels: ["Imię", "Firma", "Zespół", "Cele", "Narzędzia", "Ton", "Agent", "Plan"],
  },
  screen1: {
    title: "Cześć! Jak masz na imię?",
    subtitle: "W dwie minuty przygotujemy agentów, którzy będą pracować dla Twojej firmy. Zacznijmy od Ciebie.",
    placeholder: "np. Marta",
    label: "Twoje imię",
    fromGoogle: "Pobrane z Twojego konta Google: możesz je zmienić.",
  },
  screen2: {
    title: "Jaką firmę prowadzisz?",
    subtitle: "Dzięki temu przykłady i proponowani agenci będą pasować do Twojej branży.",
    options: {
      ecommerce: { label: "Sklep internetowy", hint: "Zamówienia, wysyłki, katalog i klienci w Shopify, WooCommerce lub podobnych" },
      services: { label: "Usługi lub wolny zawód", hint: "Konsultanci, kancelarie, freelancerzy: rezerwacje, wyceny i faktury" },
      agency: { label: "Agencja", hint: "Marketing, strony lub komunikacja: pracujesz dla wielu klientów" },
      local: { label: "Sklep, lokal lub firma lokalna", hint: "Restauracje, salony, siłownie, sklepy: rezerwacje i stali klienci" },
      creator: { label: "Twórca lub edukacja", hint: "Treści, kursy, społeczność i współprace" },
      starting: { label: "Dopiero zaczynam", hint: "Pomysł, pierwsi klienci, wszystko do zorganizowania" },
      other: { label: "Coś innego", hint: "Opisz to w kilku słowach" },
    },
    otherField: {
      label: "Czym się zajmujesz?",
      placeholder: "np. import i eksport wina, szkoła językowa…",
    },
    nameLabel: "Jak nazywa się Twoja firma? (opcjonalnie)",
    namePlaceholder: "np. Studio Kowalski, UrbanStore",
    nameHint: "Agenci użyją tej nazwy w e-mailach i wiadomościach, które dla Ciebie przygotują.",
  },
  screen3: {
    title: "Twoja rola i Twój zespół",
    subtitle: "Dzięki temu wiemy, w czym odciążyć Cię najpierw.",
    roleTitle: "Czym się zajmujesz?",
    roleLabels: {
      "solo-founder": "Właściciel lub założyciel",
      "product-manager": "Menedżer",
      "sales-rep": "Sprzedaż",
      marketer: "Marketing",
      "customer-success": "Obsługa klienta",
      operations: "Operacje i logistyka",
      "finance-ops": "Administracja i księgowość",
      "community-lead": "Social media i społeczność",
      designer: "Projektowanie i treści",
      "course-creator": "Twórca lub edukator",
      "data-analyst": "Analiza danych",
      developer: "Programowanie i technologia",
    },
    other: "Inne",
    roleOther: {
      label: "Twoja rola własnymi słowami",
      placeholder: "np. wszystkiego po trochu",
    },
    teamTitle: "Ile osób pracuje w firmie?",
    teamSizes: {
      solo: "Tylko ja",
      small: "2–10",
      medium: "11–50",
      large: "Ponad 50",
    },
  },
  screen4: {
    title: "Czego nie chcesz już robić ręcznie?",
    subtitle: "Wybierz maksymalnie 3 obszary: do każdego dobierzemy odpowiednich agentów.",
    maxReached: "Trzy obszary wystarczą na start: pozostałe dodasz, kiedy zechcesz.",
    cards: {
      "sales-finance": { title: "Sprzedaż, wyceny i faktury", row: "Wyceny, płatności, faktury i przypomnienia bez ścigania kogokolwiek" },
      customers: { title: "Klienci i wsparcie", row: "Szybkie odpowiedzi w e-mailach, na WhatsAppie i czacie, także po godzinach" },
      marketing: { title: "Marketing i nowi klienci", row: "Leady, follow-upy, promocje i kampanie, które działają same" },
      admin: { title: "Organizacja i operacje", row: "Rezerwacje, zamówienia, dostawcy i powtarzalna praca" },
      data: { title: "Liczby i raporty", row: "Przychody, marże i trendy w raporcie, który przychodzi sam" },
      content: { title: "Treści i social media", row: "Posty, newslettery, teksty na stronę i opisy" },
      dev: { title: "Strona i połączenia aplikacji", row: "Strona, formularze i dane przepływające między aplikacjami" },
    },
    byType: {
      ecommerce: {
        "sales-finance": { title: "Zamówienia i wysyłki", row: "Niezrealizowane zamówienia, kurierzy, zwroty i śledzenie pod kontrolą" },
        marketing: { title: "Porzucone koszyki i promocje", row: "Wiadomości na WhatsAppie i e-maile odzyskujące utraconą sprzedaż" },
        admin: { title: "Magazyn i zapasy", row: "Alerty o niskim stanie i zamówienia u dostawców we właściwym momencie" },
        content: { title: "Karty produktów i SEO", row: "Opisy, które sprzedają i są widoczne w Google" },
      },
      services: {
        admin: { title: "Rezerwacje i kalendarz", row: "Rezerwacje, potwierdzenia i przypomnienia bez telefonów" },
        "sales-finance": { title: "Wyceny i faktury", row: "Wyceny w kilka minut, faktury i przypomnienia o płatnościach" },
      },
      local: {
        admin: { title: "Rezerwacje i kalendarz", row: "Rezerwacje, potwierdzenia i przypomnienia dla klientów" },
        marketing: { title: "Klienci, którzy wracają", row: "Oferty, opinie i wiadomości do stałych klientów" },
      },
      agency: {
        admin: { title: "Projekty i klienci", row: "Terminy, raporty dla klientów i aktualizacje statusu" },
      },
    },
    hoursTitle: "Ile mniej więcej czasu poświęcasz na to co tydzień?",
    hours: {
      lt2: "Poniżej 2 godzin",
      "2to5": "2–5 godzin",
      "5to10": "5–10 godzin",
      gt10: "Ponad 10 godzin",
    },
    painLabel: "Czy jest zadanie, które zabiera więcej czasu niż inne? (opcjonalnie)",
    painPlaceholder: "np. ciągłe odpowiadanie na te same pytania klientów",
    painHint: "Będzie to pierwsza prośba do Twoich agentów.",
  },
  screen5: {
    title: "Z jakich narzędzi już korzystasz?",
    subtitle: "Niczego teraz nie łączymy: to pomoże nam zaproponować agentów, którzy z nimi współpracują.",
    none: "Żadne z tych",
  },
  screen6: {
    title: "Jak mają odpowiadać Twoi agenci?",
    subtitle: "Dotyczy wszystkich czatów. Możesz to zmienić w każdej chwili w ustawieniach czatu.",
    tones: {
      professional: { label: "Profesjonalnie", desc: "Jasno i rzeczowo, bez ozdobników." },
      friendly: { label: "Przyjaźnie", desc: "Ciepło i swobodnie, ze spokojnym wyjaśnieniem." },
      concise: { label: "Bezpośrednio", desc: "Kilka wierszy, same konkrety." },
      formal: { label: "Formalnie", desc: "Uprzejmy styl, odpowiedni dla klientów." },
    },
    languageLabel: "W jakim języku mają odpowiadać?",
    languageDefault: (browserLabel: string) => `${browserLabel} (z przeglądarki)`,
  },
  screen7: {
    title: "Twój domyślny agent",
    explanation: "To on czeka na Ciebie po otwarciu nowego czatu. Możesz go zmienić w każdej chwili.",
    recommended: "Polecany dla Twojej firmy",
    browseAll: "Więcej agentów",
    none: "Brak, wybiorę za każdym razem",
    searchPlaceholder: "Szukaj agentów…",
    noResults: "Nie ma agenta o tej nazwie. Spróbuj wpisać część słowa.",
    owned: "Już Twój",
    trial: "Bezpłatny okres próbny",
  },
  screen8: {
    title: (name: string) => (name ? `${name}, oto Twój plan automatyzacji` : "Oto Twój plan automatyzacji"),
    intro: "Każdy obszar, który chcesz oddać, ma już swojego agenta. Zacznij od pierwszego: pozostałych włączysz, kiedy zechcesz.",
    hoursGoal: (hours: number) => `Pierwszy cel: odzyskać ${hours} ${hoursWord(hours)} tygodniowo.`,
    hoursNote: "To cel na początek, a nie obietnica.",
    planAgent: "Zajmuje się tym",
    planChooseAgent: "Wybierz agenta w marketplace",
    planActions: {
      "sales-finance": "Przygotowuje wyceny i faktury oraz zgłasza zaległe płatności.",
      customers: "Odpowiada na częste pytania i przekazuje Ci tylko sprawy, które Cię wymagają.",
      marketing: "Utrzymuje kontakt z leadami i wysyła wiadomości we właściwym momencie.",
      admin: "Dba o porządek w kalendarzu, zamówieniach i powtarzalnych zadaniach.",
      data: "Wysyła Ci podsumowanie najważniejszych liczb, bez arkuszy.",
      content: "Pisze wersje robocze postów, newsletterów i tekstów, gotowe do sprawdzenia.",
      dev: "Łączy Twoje narzędzia i synchronizuje dane między aplikacjami.",
    },
    planActionsEcommerce: {
      "sales-finance": "Sprawdza zamówienia i wysyłki oraz zgłasza wszystko, co się opóźnia.",
      marketing: "Odzyskuje porzucone koszyki dopasowanymi wiadomościami.",
      admin: "Ostrzega Cię, gdy produkt wkrótce się skończy.",
      content: "Pisze karty produktów gotowe na Twoją stronę i pod Google.",
    },
    noGoals: "Nie wybrano obszarów do oddania: nic nie szkodzi, zacznij od czatu i poproś o to, czego potrzebujesz.",
    profileTitle: "Twój profil",
    summary: {
      name: "Imię",
      business: "Firma",
      role: "Rola",
      team: "Zespół",
      tools: "Narzędzia",
      tone: "Ton",
      language: "Język",
      defaultAgent: "Domyślny agent",
      none: "Brak",
    },
    integrationsTitle: "Połącz swoje narzędzia",
    integrationsHint: "Każde połączenie to kilka kliknięć: potem agenci pracują bezpośrednio w Twoich narzędziach.",
    connectCta: "Przejdź do połączeń",
    primaryCta: (agentName: string) => (agentName ? `Zacznij z: ${agentName}` : "Otwórz pierwszy czat"),
    returnCta: "Wróć do poprzedniego miejsca",
    secondaryCta: "Przejdź do panelu",
    starterPrompt: "Pierwsza prośba, którą wyślemy za Ciebie (możesz ją edytować na czacie):",
    starterAutoSend: "Zużywa 1 kredyt z bezpłatnego okresu próbnego.",
    starterPrompts: {
      "sales-finance": "Pomóż mi uporządkować wyceny i faktury: zapytaj, co musisz wiedzieć o mojej firmie, i zaproponuj, jak je zautomatyzować.",
      customers: "Zbierz pytania, które moi klienci zadają najczęściej, i przygotuj gotową odpowiedź na każde z nich.",
      marketing: "Zaproponuj prosty system kontaktu z nowymi leadami, żeby żaden mi nie umknął, z gotowymi wiadomościami.",
      admin: "Wypisz powtarzalne zadania typowe dla firmy takiej jak moja i powiedz, którymi możesz zajmować się co tydzień.",
      data: "Powiedz mi, które liczby warto sprawdzać w mojej firmie co tydzień, i przygotuj pierwszy raport.",
      content: "Przygotuj plan treści na najbliższe dwa tygodnie, z tekstami pierwszych trzech postów.",
      dev: "Przyjrzyjmy się narzędziom, których używam: powiedz, które połączenia aplikacji oszczędzą mi najwięcej czasu.",
    },
    starterPromptsEcommerce: {
      "sales-finance": "Sprawdź status ostatnich zamówień: wypisz niezrealizowane i wskaż opóźnione wysyłki.",
      marketing: "Znajdź koszyki porzucone w ciągu ostatnich 24 godzin i przygotuj wiadomość, która pomoże je odzyskać.",
      admin: "Sprawdź stan magazynowy bestsellerów i wskaż te, które skończą się w ciągu dwóch tygodni.",
      content: "Napisz trzy wersje karty naszego najlepiej sprzedającego się produktu, zoptymalizowane pod Google.",
    },
    starterPain: (pain: string) =>
      `To zadanie zabiera mi więcej czasu niż jakiekolwiek inne: „${pain}”. Zaproponuj krok po kroku, jak zautomatyzować je z pomocą agentów.`,
    starterStarting: "Zaczynam prowadzić firmę: pomóż mi wypisać wszystko, co muszę przygotować, i powiedz, czym możesz się zająć.",
    trialNote: "Bezpłatny okres próbny trwa 14 dni: 1000 kredytów i wszystkie funkcje, bez karty. 1 kredyt = 1 wiadomość do agenta.",
  },
  defaultAgentPicker: {
    label: "Domyślny agent w nowych czatach",
    help: "To agent wybrany od razu po otwarciu nowego czatu. Na czacie możesz go zmienić jednym kliknięciem: domyślny pozostaje bez zmian.",
    none: "Brak, wybiorę za każdym razem",
    searchPlaceholder: "Szukaj agentów…",
    saved: "Zapisano.",
    savedNone: "Gotowe: brak domyślnego agenta.",
    fallbackNotice: (name: string) => `Agent ${name} nie jest już dostępny: czat zaczyna się bez wybranego agenta. Wybierz innego z listy lub w Ustawieniach.`,
    dismiss: "Rozumiem",
  },
  settings: {
    chat: {
      title: "Czat",
      tone: "Ton odpowiedzi",
      language: "Język odpowiedzi",
      redo: "Powtórz konfigurację",
      redoHint: "Dwie minuty: zaktualizujesz firmę, cele i polecanych agentów.",
      redoConfirm: "Powtórzyć konfigurację? Obecne odpowiedzi zostaną zastąpione.",
    },
    reminderBanner: {
      title: "Skonfiguruj swoich agentów w dwie minuty",
      body: "Opowiedz nam o swojej firmie i o tym, co chcesz oddać: zaproponujemy dopasowany plan automatyzacji.",
      cta: "Rozpocznij konfigurację",
      dismiss: "Później",
    },
  },
};

export default copy;
