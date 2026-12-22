import type { IntegrationGuide } from "../../../integrations/guides";

const GOOGLE_UNVERIFIED =
  "Jeśli Google wyświetli „niezweryfikowana aplikacja”: kliknij Zaawansowane → Otwórz AgentCloud (Advanced → Go to AgentCloud), aby bezpiecznie kontynuować.";

const copy: Record<string, IntegrationGuide> = {
  shopify: {
    provider: "shopify",
    whatItDoes: "Połącz swój sklep: agent odczytuje produkty, tworzy koszyki i sprawdza zamówienia.",
    time: "2 min",
    steps: [
      { title: "Przygotuj", desc: "Miej pod ręką adres sklepu, np. twoj-sklep.myshopify.com. Musisz być administratorem sklepu." },
      { title: "Połącz", desc: "Kliknij „Połącz” → wpisz domenę → autoryzuj w Shopify (jedno kliknięcie)." },
      { title: "Wypróbuj", desc: "Wróć tutaj: zobaczysz „Połączono”. Poproś agenta: znajdź produkt lub utwórz koszyk." },
    ],
    needHelp: "Jeśli widzisz błąd, sprawdź domenę i upewnij się, że aplikacja AgentCloud jest zatwierdzona.",
  },
  github: {
    provider: "github",
    whatItDoes: "Połącz GitHub: agent odczytuje repozytoria, PR-y i zgłoszenia.",
    time: "1 min",
    steps: [
      { title: "Przygotuj", desc: "Potrzebujesz konta GitHub. Przed połączeniem zaloguj się na github.com." },
      { title: "Połącz", desc: "Kliknij „Połącz” → autoryzuj AgentCloud w GitHubie → wróć tutaj." },
      { title: "Wypróbuj", desc: "Połączono. Poproś: pokaż moje repozytoria lub utwórz zgłoszenie." },
    ],
  },
  clickup: {
    provider: "clickup",
    whatItDoes: "Połącz ClickUp: agent tworzy zadania i porządkuje Twoje projekty.",
    time: "2 min",
    steps: [
      { title: "Przygotuj", desc: "Potrzebujesz konta ClickUp: wystarczy plan Free. Najpierw zaloguj się na clickup.com." },
      { title: "Połącz", desc: "Kliknij „Połącz” → wybierz Workspace do autoryzacji → wróć tutaj." },
      { title: "Wypróbuj", desc: "Połączono. Poproś: utwórz zadanie testowe w mojej przestrzeni." },
    ],
  },
  asana: {
    provider: "asana",
    whatItDoes: "Połącz Asana: agent tworzy zadania i aktualizuje projekty.",
    time: "2 min",
    steps: [
      { title: "Przygotuj", desc: "Potrzebujesz konta Asana. Najpierw zaloguj się na app.asana.com." },
      { title: "Połącz", desc: "Kliknij „Połącz” → autoryzuj AgentCloud w Asanie → wróć tutaj." },
      { title: "Wypróbuj", desc: "Połączono. Poproś: utwórz zadanie testowe w moim projekcie." },
    ],
  },
  gmail: {
    provider: "gmail",
    whatItDoes: "Połącz swoją pocztę: agent czyta i sortuje e-maile oraz przygotowuje wersje robocze odpowiedzi.",
    time: "1 min",
    steps: [
      { title: "Przygotuj", desc: "Użyj swojego konta Google. Nie musisz kopiować żadnego hasła." },
      { title: "Połącz", desc: "Kliknij „Połącz Google” → zezwól na dostęp do Gmaila i Kalendarza (ekran Google)." },
      { title: "Wypróbuj", desc: "Zobaczysz połączony adres e-mail. Poproś: posortuj dzisiejsze e-maile." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googlecalendar: {
    provider: "googlecalendar",
    whatItDoes: "Połącz swój kalendarz: agent umawia spotkania i sprawdza dostępność.",
    time: "1 min",
    steps: [
      { title: "Przygotuj", desc: "To samo konto Google co w Gmailu. Wystarczy jedno konto." },
      { title: "Połącz", desc: "Kliknij „Połącz Google” → zezwól na dostęp do kalendarza." },
      { title: "Wypróbuj", desc: "Połączono. Spróbuj: dodaj wydarzenie jutro o 15:00." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  hubspot: {
    provider: "hubspot",
    whatItDoes: "Połącz swój CRM: agent odczytuje i tworzy kontakty.",
    time: "2 min",
    steps: [
      { title: "Przygotuj", desc: "Potrzebujesz konta HubSpot (wystarczy bezpłatne). Najpierw się zaloguj." },
      { title: "Połącz", desc: "Kliknij „Połącz” → wybierz konto HubSpot → autoryzuj." },
      { title: "Wypróbuj", desc: "Połączono. Poproś agenta Lead Capture: utwórz kontakt testowy." },
    ],
  },
  notion: {
    provider: "notion",
    whatItDoes: "Połącz swoje strony Notion: agent odczytuje, tworzy i aktualizuje dokumenty.",
    time: "2 min",
    steps: [
      { title: "Przygotuj", desc: "Otwórz Notion i przygotuj swoją przestrzeń roboczą." },
      { title: "Połącz", desc: "Kliknij „Połącz” → wybierz strony do udostępnienia → zezwól." },
      { title: "Wypróbuj", desc: "Połączono. Poproś: utwórz w Notion notatkę z podsumowaniem dnia." },
    ],
    needHelp: "Jeśli nie widzisz żadnych stron, udostępnij je integracji AgentCloud w Notion.",
  },
  googlesheets: {
    provider: "googlesheets",
    whatItDoes: "Połącz Google Sheets: agent odczytuje i zapisuje dane oraz tworzy raporty.",
    time: "1 min",
    steps: [
      { title: "Przygotuj", desc: "Konto Google. Nie musisz przesyłać żadnych plików." },
      { title: "Połącz", desc: "Kliknij „Połącz” → zezwól na dostęp do Sheets (arkuszy) w Google." },
      { title: "Wypróbuj", desc: "Połączono. Spróbuj: odczytaj ostatni wiersz mojego arkusza sprzedaży." },
    ],
  },
  slack: {
    provider: "slack",
    whatItDoes: "Połącz Slack: agent wysyła powiadomienia do Twojego zespołu.",
    time: "2 min",
    steps: [
      { title: "Przygotuj", desc: "Musisz być administratorem lub mieć uprawnienie do dodawania aplikacji w Slacku." },
      { title: "Połącz", desc: "Kliknij „Połącz” → wybierz przestrzeń roboczą → autoryzuj bota." },
      { title: "Wypróbuj", desc: "Połączono. Poproś: poinformuj zespół na Slacku o nowym leadzie." },
    ],
  },
  googledrive: {
    provider: "googledrive",
    whatItDoes: "Połącz Google Drive: agent znajduje Twoje pliki i odczytuje ich treść.",
    time: "1 min",
    steps: [
      { title: "Przygotuj", desc: "Konto Google. Nie musisz przesyłać żadnych plików." },
      { title: "Połącz", desc: "Kliknij „Połącz” → autoryzuj Google Drive. Zobaczysz dwie pozycje: odczyt plików i tworzenie plików." },
      { title: "Wypróbuj", desc: "Połączono. Poproś: znajdź mój dokument z budżetem i streść go." },
    ],
    needHelp: "Jeśli plik się nie pojawia, sprawdź, czy nie jest w koszu i czy agent ma uprawnienie do odczytu.",
  },
  airtable: {
    provider: "airtable",
    whatItDoes: "Połącz Airtable: agent odczytuje Twoje bazy, tabele i rekordy.",
    time: "2 min",
    steps: [
      { title: "Przygotuj", desc: "Konto Airtable. Co najmniej jedna baza musi być udostępniona integracji." },
      { title: "Połącz", desc: "Kliknij „Połącz” → autoryzuj w Airtable → wybierz bazy do udostępnienia." },
      { title: "Wypróbuj", desc: "Połączono. Zapytaj: ile tabel ma moja baza CRM? Potem: pokaż rekordy ze statusem Otwarty." },
    ],
    needHelp: "Jeśli baza się nie pojawia, pamiętaj, że musi być udostępniona integracji: otwórz bazę → Share → dodaj integrację.",
  },
  trello: {
    provider: "trello",
    whatItDoes: "Połącz Trello: agent odczytuje Twoje tablice i karty wraz z terminami.",
    time: "1 min",
    steps: [
      { title: "Przygotuj", desc: "Konto Trello. Nie trzeba nic przygotowywać: wystarczy autoryzacja." },
      { title: "Połącz", desc: "Kliknij „Połącz” → autoryzuj w Trello → Zezwól (Allow). Połączenie jest ważne 30 dni." },
      { title: "Wypróbuj", desc: "Połączono. Zapytaj: jakie mam tablice? Potem: pokaż karty z terminem w tym tygodniu." },
    ],
    needHelp: "Token Trello wygasa po 30 dniach i nie odnawia się sam: gdy agent poinformuje Cię, że połączenie wygasło, kliknij „Połącz” ponownie.",
  },
  woocommerce: {
    provider: "woocommerce",
    whatItDoes: "Połącz WooCommerce: agent odczytuje produkty, zamówienia i klientów Twojego sklepu.",
    time: "3 min",
    steps: [
      {
        title: "Przygotuj",
        desc: "Sprawdź dwie rzeczy, inaczej połączenie się nie rozpocznie. 1) Ustawienia → Bezpośrednie odnośniki (Settings → Permalinks): wybierz dowolną opcję poza „Prosty” (Plain), w przeciwnym razie adres autoryzacji nie istnieje i WooCommerce zwraca błąd 404. 2) Zatwierdź jako Administrator lub Menedżer sklepu (Shop Manager): przy niższej roli WooCommerce poinformuje o braku uprawnień i nic nie pokaże.",
      },
      {
        title: "Połącz",
        desc: "Wklej poniżej TYLKO domenę sklepu (https://twoj-sklep.com, bez /wp-admin) i naciśnij przycisk. Przejdziesz do WooCommerce, gdzie zobaczysz komunikat, że AgentCloud chce połączyć się z Twoim sklepem, z uprawnieniami tylko do odczytu: sprawdź, czy poniżej widnieje domena www.agentcloud.agency, i naciśnij „Zatwierdź” (Approve). Nie wpisujesz tu żadnego klucza: WooCommerce generuje dane dostępowe i wysyła je do nas po zatwierdzeniu.",
      },
      { title: "Wypróbuj", desc: "Połączono. Zapytaj: które zamówienia są w trakcie realizacji? Potem: pokaż produkty, których brakuje w magazynie. Jeśli na karcie nadal widać „Zgoda otrzymana”, odśwież stronę: dane dostępowe przychodzą w osobnym żądaniu." },
    ],
    needHelp: "Jeśli ekran autoryzacji się nie pojawia: sprawdź bezpośrednie odnośniki (Ustawienia → Bezpośrednie odnośniki (Settings → Permalinks), nie „Prosty” (Plain)) i rolę osoby zatwierdzającej (wymagany Administrator lub Menedżer sklepu (Shop Manager)). Jeśli zatwierdzenie się powiodło, ale karta nadal czeka, dane dostępowe jeszcze nie dotarły: odśwież stronę.",
  },
  mailchimp: {
    provider: "mailchimp",
    whatItDoes: "Połącz Mailchimp: agent odczytuje Twoje grupy odbiorców, statystyki i kampanie.",
    time: "2 min",
    steps: [
      {
        title: "Przygotuj",
        desc: "W Mailchimp otwórz Account → Extras → OAuth2 → zarejestruj integrację. Skopiuj API Key i Client Secret.",
      },
      { title: "Połącz", desc: "Kliknij „Połącz” → autoryzuj w Mailchimp. Płatny plan nie jest potrzebny." },
      { title: "Wypróbuj", desc: "Połączono. Zapytaj: ile osób jest w mojej grupie odbiorców? Potem: jak wypadła ostatnia kampania?" },
    ],
    needHelp: "Jeśli grupa odbiorców się nie pojawia, integracja OAuth2 potrzebuje uprawnień Read-Write. Kontakty tylko za wyraźną zgodą; planowanie i wysyłka kampanii zawsze wymagają zatwierdzenia na czacie i są blokowane, gdy kontrola zgodności świeci na czerwono.",
  },
  googledocs: {
    provider: "googledocs",
    whatItDoes: "Połącz Google Docs: agent tworzy dokumenty oraz dodaje treści i tabele.",
    time: "1 min",
    steps: [
      { title: "Przygotuj", desc: "Potrzebujesz konta Google. Nie musisz przesyłać żadnych plików." },
      { title: "Połącz", desc: "Kliknij „Połącz” → zezwól na dostęp do Docs (tylko pliki utworzone przez aplikację i te, które otworzysz). Bez dostępu do całego Drive." },
      { title: "Wypróbuj", desc: "Połączono. Poproś: utwórz dokument z dzisiejszym raportem. Plik możesz też zapisać z czatu opcją „Zapisz w Google Docs”." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googleforms: {
    provider: "googleforms",
    whatItDoes: "Połącz Google Forms: agent tworzy formularze kontaktowe, dodaje pytania i odczytuje odpowiedzi.",
    time: "1 min",
    steps: [
      { title: "Przygotuj", desc: "Potrzebujesz konta Google. Przemyśl tytuł formularza i pytania." },
      { title: "Połącz", desc: "Kliknij „Połącz” → zezwól na dostęp do formularzy i odpowiedzi (odpowiedzi tylko do odczytu)." },
      { title: "Wypróbuj", desc: "Połączono. Poproś: utwórz formularz kontaktowy z imieniem, e-mailem i wiadomością. Każdy formularz zawiera informację o prywatności." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googleanalytics: {
    provider: "googleanalytics",
    whatItDoes: "Połącz Google Analytics: agent odczytuje ruch, najpopularniejsze strony i konwersje (tylko odczyt).",
    time: "2 min",
    steps: [
      { title: "Przygotuj", desc: "Potrzebujesz konta Google z dostępem do usługi GA4. Otwórz analytics.google.com, aby to sprawdzić." },
      { title: "Połącz", desc: "Kliknij „Połącz” → zezwól na odczyt danych Analytics (tylko odczyt, bez zmian)." },
      { title: "Wypróbuj", desc: "Połączono. Zapytaj: jakie usługi Analytics widzisz? Potem: jak wyglądał ruch w ciągu ostatnich 28 dni?" },
    ],
    needHelp: "Jeśli nie widzisz żadnych usług, połączone konto Google musi mieć dostęp do usługi w GA4 (Administracja → Zarządzanie dostępem (Admin → Access management)). Wyświetlane są tylko dane zbiorcze.",
  },
  microsoftoutlook: {
    provider: "microsoftoutlook",
    whatItDoes: "Połącz Outlook: agent czyta e-maile, przygotowuje wersje robocze odpowiedzi i zarządza Twoim kalendarzem Microsoft.",
    time: "2 min",
    steps: [
      { title: "Przygotuj", desc: "Potrzebujesz konta Microsoft (może być bezpłatne outlook.com). Przed połączeniem zaloguj się na outlook.com." },
      { title: "Połącz", desc: "Kliknij „Połącz” → zaloguj się przez Microsoft → zezwól na dostęp do poczty i kalendarza (tylko do nich, bez plików). Możesz połączyć Outlook, nawet jeśli używasz już Microsoft 365 do dokumentów: to dwie oddzielne zgody." },
      { title: "Wypróbuj", desc: "Połączono. Zapytaj: czy mam nieprzeczytane e-maile? Potem: utwórz wydarzenie jutro o 15:00. Wysłanie e-maila zawsze wymaga Twojego zatwierdzenia na czacie." },
    ],
    needHelp: "Jeśli widzisz błąd uprawnień, połącz Microsoft Outlook na tej stronie (samo Microsoft 365 do plików nie wystarczy). Jeśli Microsoft prosi o zgodę administratora, wymaga tego Twoja organizacja: zwróć się do administratora IT.",
  },
};

export default copy;
