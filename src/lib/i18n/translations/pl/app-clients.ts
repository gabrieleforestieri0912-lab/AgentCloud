import type { ClientPageContent, DocumentedClientSlug } from "../../appClients";

const cli: ClientPageContent = {
  metaTitle: "AgentCloud CLI: już wkrótce",
  metaDescription:
    "Nadchodzi AgentCloud CLI: agenci w skryptach, cronie i potokach CI/CD, logowanie w przeglądarce i wznawianie sesji. Zobacz, jak to będzie działać.",
  badge: "Terminal",
  titleA: "Agenci AI",
  titleB: "w Twoim terminalu",
  subtitle:
    "Jeden program dla wszystkich Twoich agentów: rozmawiaj w pełnoekranowym TUI, uruchamiaj zadania ze skryptów i wracaj do wczorajszej sesji.",
  available: false,
  statusLabel: "Wkrótce",
  statusNote:
    "Nie ma go jeszcze na npm, ale to kwestia czasu. Oto jak będzie działać. Dziś nie ma jeszcze nic do pobrania.",
  backLabel: "Aplikacje i rozszerzenia",
  installTitle: "Jak będzie wyglądać instalacja",
  installNote:
    "Przez npm lub skrypt: oba sposoby zainstalują to samo polecenie agentcloud, z logowaniem w przeglądarce i wznawianiem sesji.",
  installSteps: [
    { label: "Zainstaluj przez npm lub skrypt" },
    { label: "Zaloguj się w przeglądarce, bez wpisywania hasła" },
    { label: "Otwórz czat i wybierz agenta" },
  ],
  featuresTitle: "Co będzie potrafić",
  features: [
    {
      title: "Odpowiedzi na bieżąco",
      text: "Rozmowa pojawia się na żywo, z formatowaniem markdown i diffem każdego pliku zmienionego przez agenta.",
    },
    {
      title: "Pełnoekranowe TUI",
      text: "Czat z panelem bocznym, historią sesji i menu poleceń: wygodny jak dobry edytor.",
    },
    {
      title: "Wznawianie sesji",
      text: "Flaga --resume <id> wznawia rozmowę dokładnie tam, gdzie została przerwana.",
    },
    {
      title: "Gotowe na CI",
      text: "Poza interaktywnym terminalem kolory wyłączają się same, a tokeny API act_ uwierzytelniają bez przeglądarki.",
    },
  ],
  ctaTitle: "Chcesz wiedzieć, kiedy premiera?",
  ctaText:
    "Do tego czasu możesz korzystać z tych samych agentów na stronie: to samo konto, te same integracje.",
  ctaLabel: "Skontaktuj się",
};

const extension: ClientPageContent = {
  metaTitle: "Rozszerzenie przeglądarki AgentCloud: już wkrótce",
  metaDescription:
    "Rozszerzenie AgentCloud trafi wkrótce do Chrome Web Store: panel boczny, który działa na aktywnej karcie z tymi samymi agentami.",
  badge: "Przeglądarka",
  titleA: "Pomocnik",
  titleB: "w każdej karcie",
  subtitle:
    "Panel boczny, który widzi przeglądaną stronę i korzysta z tych samych agentów: streszcza, wyciąga dane i odpowiada na podstawie tego, co masz przed oczami.",
  available: false,
  statusLabel: "Wkrótce",
  statusNote:
    "Jeszcze go nie opublikowaliśmy, ale wkrótce trafi do Chrome Web Store. Oto jak będzie działać, bez ręcznego wczytywania pakietu.",
  backLabel: "Aplikacje i rozszerzenia",
  installTitle: "Jak będzie wyglądać instalacja",
  installNote:
    "Wyłącznie z oficjalnego sklepu, z automatycznymi aktualizacjami: bez wczytywania pakietu w trybie dewelopera.",
  installSteps: [
    { label: "Zainstaluj z Chrome Web Store" },
    { label: "Otwórz panel boczny na karcie, na której pracujesz" },
    { label: "Zaloguj się na to samo konto, którego używasz na stronie" },
  ],
  featuresTitle: "Co będzie potrafić",
  features: [
    {
      title: "Czyta aktywną kartę",
      text: "Pracuje na tekście, tabeli lub formularzu, który masz przed sobą, bez kopiowania i wklejania.",
    },
    {
      title: "Panel boczny",
      text: "Działa obok strony, więc nie tracisz z oczu tego, co czytasz.",
    },
    {
      title: "Ta sama sesja co na stronie",
      text: "Korzysta z konta, na które logujesz się na stronie: bez wklejania tokenów.",
    },
    {
      title: "Przeglądarki Chromium",
      text: "Stworzone dla Chrome, Edge, Brave i Opery. Ci sami agenci i te same integracje co na platformie.",
    },
  ],
  ctaTitle: "Chcesz wiedzieć, kiedy premiera?",
  ctaText:
    "Do tego czasu możesz korzystać z tych samych agentów na stronie lub w CLI: te same konta, te same integracje.",
  ctaLabel: "Skontaktuj się",
};

const desktop: ClientPageContent = {
  metaTitle: "Aplikacja desktopowa AgentCloud: dlaczego warto ją pobrać",
  metaDescription:
    "Z aplikacją desktopową AgentCloud agent pracuje także na Twoim komputerze: Twoje foldery i terminal, osobna przeglądarka, lokalne serwery MCP i szyfrowane klucze. Wkrótce na macOS, Windows i Linux.",
  badge: "Desktop",
  titleA: "Twój zespół AI",
  titleB: "w Twoim komputerze",
  subtitle:
    "Na stronie agent pracuje w chmurze na plikach, które prześlesz. Z aplikacją desktopową działa także na Twoim komputerze: otwiera foldery, korzysta z terminala i przegląda sieć za Ciebie, pytając o zgodę.",
  available: false,
  statusLabel: "Wkrótce",
  statusNote:
    "Link do pobrania pojawi się tutaj od razu po publikacji. Tymczasem ze wszystkich innych funkcji możesz już korzystać na stronie, na tym samym koncie.",
  backLabel: "Aplikacje i rozszerzenia",
  release: {
    statusLabel: "Dostępna",
    statusNote: "Wersja {version}.",
    signedNote: "Na macOS i Windows aplikacja jest podpisana, więc system rozpoznaje ją jako bezpieczną.",
    downloadTitle: "Pobierz aplikację",
    downloadNote: "Wybierz plik dla swojego systemu, zainstaluj go i zaloguj się na swoje konto AgentCloud.",
    labels: {
      "mac-arm64": "macOS (Apple Silicon, M1 i nowsze)",
      "mac-x64": "macOS (Intel)",
      "mac-universal": "macOS",
      "win-x64": "Windows 10 i 11",
      "linux-AppImage": "Linux (.AppImage)",
      "linux-deb": "Linux (.deb, Ubuntu i Debian)",
    },
    unsignedWinTitle: "Jeśli Windows wyświetli „System Windows ochronił ten komputer”",
    unsignedWinText:
      "Aplikacja nie jest jeszcze podpisana certyfikatem, dlatego Windows ostrzega przy pierwszym uruchomieniu. Kliknij „Więcej informacji” (More info), a potem „Uruchom mimo to” (Run anyway): zobaczysz to tylko raz.",
    allFiles: "Wszystkie wersje na GitHub",
    ctaLabel: "Utwórz konto",
  },
  comparison: {
    title: "Strona czy aplikacja desktopowa: co się zmienia",
    subtitle: "To samo konto, ci sami agenci i ta sama historia. Zmienia się to, gdzie agent może pracować.",
    webLabel: "Na stronie",
    clientLabel: "W aplikacji desktopowej",
    rows: [
      {
        topic: "Pliki i komputer",
        web: "Pliki przesyłasz do czatu ręcznie. W płatnym planie polecenia działają na maszynie z Linuxem w chmurze.",
        client: "Podłączasz folder na swoim komputerze: agent czyta, przeszukuje i edytuje pliki, a każda zmiana czeka na Twoją zgodę. Terminal to prawdziwy terminal Twojego komputera.",
      },
      {
        topic: "Jak pracuje agent",
        web: "Czat, generowane pliki i strony, projekty oraz zaplanowane automatyzacje.",
        client: "Pracuje także na Twoim komputerze, z trzema poziomami autonomii: pyta o wszystko, sam edytuje pliki albo wszystko robi automatycznie. W folderach git używa osobnej kopii, którą zatwierdzasz lub odrzucasz.",
      },
      {
        topic: "Połączone narzędzia",
        web: "Konektory online, takie jak Gmail, Shopify i Notion, a do tego umiejętności i wtyczki.",
        client: "Także serwery MCP działające na Twoim komputerze i Twoje klucze API, zaszyfrowane w systemowym magazynie kluczy i nigdy niepokazywane AI.",
      },
      {
        topic: "Przeglądanie sieci",
        web: "Agent wyszukuje i czyta strony z serwera, ale nie otwiera ich za Ciebie.",
        client: "Wbudowana przeglądarka, oddzielona od Twojej: agent otwiera strony i wypełnia je, a przy nowych witrynach, bankach i ważnych działaniach prosi o zgodę.",
      },
      {
        topic: "Kiedy lepsza jest strona",
        web: "Niczego nie instalujesz, pracujesz z dowolnego komputera i udostępniasz czaty linkiem. Zaplanowane automatyzacje działają w chmurze nawet przy wyłączonym komputerze.",
        client: "Osobne okno tylko dla agenta i sesja, która nie wylogowuje. Praca na Twoim komputerze zatrzymuje się po zamknięciu aplikacji.",
      },
    ],
    note: "Nie musisz wybierać: strona i aplikacja działają razem, na tym samym koncie.",
  },
  installTitle: "Jak będzie wyglądać instalacja",
  installNote: "Pobierzesz oficjalny plik z tej strony.",
  installSteps: [
    { label: "Pobierz pakiet dla swojego systemu", code: "macOS — .dmg" },
    { label: "Windows", code: "Windows — .exe" },
    { label: "Linux", code: "Linux — .AppImage, .deb" },
    { label: "Zaloguj się na to samo konto: Twoi agenci już tam będą" },
  ],
  featuresTitle: "Co potrafi aplikacja",
  features: [
    {
      title: "Foldery na Twoim komputerze",
      text: "Agent pracuje na Twoich plikach bez ich przesyłania. Wrażliwe pliki, takie jak .env i klucze prywatne, pozostają poza jego zasięgiem.",
    },
    {
      title: "Terminal Twojego komputera",
      text: "Do 8 prawdziwych terminali, z których korzystasz razem z agentem.",
    },
    {
      title: "Jasne uprawnienia",
      text: "Zatwierdzaj każde ważne działanie albo samodzielnie ustal, co agent może robić bez pytania, a czego nigdy.",
    },
    {
      title: "Ta sama platforma",
      text: "Ci sami agenci, te same integracje i ta sama historia co na stronie.",
    },
  ],
  ctaTitle: "Chcesz wypróbować ją przed innymi?",
  ctaText:
    "Tymczasem możesz pracować z tymi samymi agentami na stronie, na tym samym koncie.",
  ctaLabel: "Skontaktuj się",
};

const copy: Record<DocumentedClientSlug, ClientPageContent> = { cli, extension, desktop };

export default copy;
