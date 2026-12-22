import type { SolutionCopy, SolutionSlug } from "../../solutions";

const copy: Record<SolutionSlug, SolutionCopy> = {
  ecommerce: {
    navTitle: "Shopify i e-commerce",
    navText: "Wyszukuj produkty, twórz linki do koszyka i sprawdzaj status zamówień.",
    metaTitle: "Shopify i e-commerce: agenci AI dla Twojego sklepu | AgentCloud",
    metaDescription:
      "Wyszukiwanie produktów, linki do koszyka, status zamówień, porzucone koszyki i magazyn bez ręcznej pracy. Agenci połączeni z Shopify, gotowi w kilka minut.",
    badge: "Rozwiązanie · E-commerce",
    title: "Twój sklep internetowy",
    titleAccent: "nigdy nie staje",
    subtitle:
      "Agenci AI połączeni z Shopify wyszukują produkty, tworzą linki do koszyka, śledzą zamówienia i odzyskują porzucone koszyki — a Ty zajmujesz się sprzedażą.",
    challengeTitle: "Typowy dzień właściciela sklepu",
    challengeText:
      "Większość czasu pochłania nie rozwijanie sklepu, lecz odpowiadanie na te same pytania i ręczne sprawdzanie tych samych liczb:",
    challengePoints: [
      "„Czy jest rozmiar 42?” i te same pytania o każdej porze dnia i nocy",
      "Ręczne sprawdzanie statusu zamówień, wysyłek i zwrotów",
      "Porzucone koszyki, do których nikt już nie wraca",
    ],
    stepsTitle: "Jak to działa, krok po kroku",
    steps: [
      {
        title: "Połącz Shopify",
        text: "Autoryzuj sklep w kilka kliknięć przez oficjalne logowanie Shopify: bez pisania kodu i kopiowania kluczy.",
      },
      {
        title: "Wybierz agentów",
        text: "shopify-agent zajmie się sprzedażą i zamówieniami, inventory-logistics magazynem i wysyłką, a cart-recovery-agent odzyska porzucone koszyki.",
      },
      {
        title: "Pisz jak do kogoś z zespołu",
        text: "„Znajdź niebieski model, podaj stan magazynowy i utwórz link do koszyka z rozmiarem 42”: bez specjalnych poleceń, zwykłym językiem.",
      },
      {
        title: "Agenci działają i zdają relację",
        text: "Każde działanie trafia do historii wraz z liczbą zużytych tokenów: zawsze wiesz, co się wydarzyło, kiedy i ile kosztowało.",
      },
    ],
    featuresTitle: "Wszystko, co zrobi dla Twojego sklepu",
    features: [
      {
        title: "Wyszukiwanie produktów",
        text: "Znajduje artykuły według nazwy, rozmiaru, koloru lub dostępności i odpowiada na podstawie prawdziwych danych z katalogu.",
      },
      {
        title: "Linki do koszyka",
        text: "Tworzy bezpośrednie linki do koszyka z właściwymi wariantami, gotowe do wklejenia na czacie, w e-mailu lub w mediach społecznościowych.",
      },
      {
        title: "Status zamówienia",
        text: "Sprawdza na bieżąco, czy zamówienie zostało wysłane, dostarczone lub zwrócone, bez otwierania panelu Shopify.",
      },
      {
        title: "Porzucone koszyki",
        text: "Wykrywa porzucone koszyki i przygotowuje wiadomość, która zachęca do powrotu, dopasowaną do produktu.",
      },
      {
        title: "Magazyn i uzupełnianie zapasów",
        text: "Sygnalizuje niskie stany, porównuje sprzedaż z zapasami i ostrzega, zanim produkt się skończy.",
      },
      {
        title: "Opinie i uwagi",
        text: "Zbiera opinie klientów i podsumowuje problemy, które warto rozwiązać.",
      },
    ],
    integrationsTitle: "Łączy się z Twoimi narzędziami",
    integrationsText:
      "Sercem jest Shopify, ale dane płyną tam, gdzie już pracujesz: do arkuszy, poczty, kanałów zespołu i płatności.",
    integrations: [
      "Shopify",
      "Google Sheets",
      "Gmail",
      "Slack",
      "Stripe",
      "HubSpot",
    ],
    agentsTitle: "Agenci do tego rozwiązania",
    agentsText:
      "Łącz ich dowolnie: zacznij od jednego i dodawaj kolejnych, gdy będą potrzebni.",
    faqTitle: "Najczęściej zadawane pytania",
    faq: [
      {
        q: "Czy muszę umieć programować?",
        a: "Nie. Shopify łączysz przez oficjalne logowanie OAuth: klikasz, autoryzujesz i gotowe. Całą resztę załatwiasz, pisząc w swoim języku.",
      },
      {
        q: "Czy muszę zmieniać sklep lub motyw?",
        a: "Nie, sklep zostaje dokładnie taki, jaki jest. Agenci odczytują te same dane co panel administracyjny i na nich pracują, bez instalowania motywów ani wtyczek w witrynie.",
      },
      {
        q: "Czy agenci mogą usuwać zamówienia lub produkty?",
        a: "Wrażliwe operacje wymagają potwierdzenia i są zapisywane w historii. To Ty decydujesz, które działania przebiegają swobodnie, a które wymagają zatwierdzenia.",
      },
      {
        q: "Czy mogę wypróbować bez zobowiązań?",
        a: "Tak: załóż konto, połącz sklep i zacznij korzystać z agentów. Jeśli to nie dla Ciebie, po prostu przestań — poza aktywną subskrypcją nic Cię nie wiąże.",
      },
    ],
    ctaTitle: "Niech sklep pracuje dla Ciebie",
    ctaText:
      "Połącz Shopify i wydaj pierwsze polecenie w niecałe dwie minuty. Resztą zajmą się agenci.",
    ctaPrimary: "Zacznij bezpłatnie",
    ctaSecondary: "Porozmawiaj z nami",
  },
  "lead-capture": {
    navTitle: "Pozyskiwanie leadów",
    navText: "Automatycznie zbieraj kontakty z formularzy i swojej strony.",
    metaTitle: "Pozyskiwanie leadów: kontakty prosto z formularzy | AgentCloud",
    metaDescription:
      "Formularze, czat i media społecznościowe zamieniają się w uporządkowane, zakwalifikowane kontakty: automatyczne zbieranie, uzupełnianie danych i powiadomienia dla sprzedaży.",
    badge: "Rozwiązanie · Marketing",
    title: "Każdy kontakt trafia",
    titleAccent: "we właściwe ręce",
    subtitle:
      "Zgłoszenia z formularzy, czatu, e-maili i mediów społecznościowych są automatycznie zbierane, uzupełniane i przekazywane właściwemu handlowcowi — koniec z kopiowaniem do arkuszy.",
    challengeTitle: "Gdzie giną leady",
    challengeText:
      "Lead przychodzi i znika: w niewłaściwej skrzynce, we wspólnym arkuszu, którego nikt nie aktualizuje, w wiadomości na Instagramie przeczytanej i zapomnianej.",
    challengePoints: [
      "Formularze trafiające do różnych skrzynek i odpowiedzi wysyłane za późno",
      "Kontakty przepisywane ręcznie do arkuszy, o które nikt naprawdę nie dba",
      "Brak wiedzy, z których kanałów pochodzą leady, które stają się klientami",
    ],
    stepsTitle: "Jak to działa, krok po kroku",
    steps: [
      {
        title: "Połącz źródła",
        text: "Formularze na stronie, czat, WhatsApp, e-mail i Google Forms: każdy kanał, którym przychodzą kontakty, jest stale monitorowany.",
      },
      {
        title: "Określ, co jest leadem",
        text: "Wskaż, które kontakty są ważne (a które nie) i według jakich reguł: orientacyjny budżet, interesujący produkt, lokalizacja.",
      },
      {
        title: "Agenci zbierają i uzupełniają dane",
        text: "Każdy kontakt jest ujednolicany, sprawdzany pod kątem duplikatów i uzupełniany o publicznie dostępne informacje.",
      },
      {
        title: "Zespół dostaje powiadomienie",
        text: "Właściwy handlowiec otrzymuje wiadomość z pełnym kontekstem: skąd pochodzi kontakt, o co pyta i na co odpowiedzieć najpierw.",
      },
    ],
    featuresTitle: "Wszystko, co zrobi dla Ciebie",
    features: [
      {
        title: "Zbieranie w jednym miejscu",
        text: "Wszystkie kanały w jednym lejku: żaden lead nie przepadnie już w cudzej skrzynce.",
      },
      {
        title: "Automatyczne usuwanie duplikatów",
        text: "Gdy ta sama osoba wypełni dwa formularze, powstanie jedna karta z pełną historią kontaktu.",
      },
      {
        title: "Uzupełnianie danych",
        text: "Imię i nazwisko, stanowisko, firma i publicznie dostępne informacje: handlowiec nigdy nie zaczyna od zera.",
      },
      {
        title: "Powiadomienia dla zespołu",
        text: "Slack lub e-mail, gdy tylko pojawi się gorący kontakt, ze wszystkim, co potrzebne do natychmiastowej odpowiedzi.",
      },
      {
        title: "Segmentacja",
        text: "Kontakty są dzielone według zainteresowań i etapu, więc marketing trafia do każdej grupy z właściwym przekazem.",
      },
      {
        title: "Raporty o źródłach",
        text: "Zobacz, które kanały naprawdę przynoszą wartościowe kontakty, a w które nie warto dalej inwestować.",
      },
    ],
    integrationsTitle: "Łączy się z Twoimi narzędziami",
    integrationsText:
      "Kontakty wpływają z formularzy i trafiają do CRM, arkuszy i kanałów, z których Twój zespół korzysta na co dzień.",
    integrations: [
      "Google Forms",
      "Google Sheets",
      "HubSpot",
      "Gmail",
      "Slack",
      "WhatsApp",
    ],
    agentsTitle: "Agenci do tego rozwiązania",
    agentsText:
      "lead-capture zbiera, crm-agent porządkuje i powiadamia: razem prowadzą kontakt przez całą drogę.",
    faqTitle: "Najczęściej zadawane pytania",
    faq: [
      {
        q: "Czy muszę zmieniać swoje formularze?",
        a: "Nie. Obecne formularze działają dokładnie tak jak dotąd: agenci odczytują dane tam, gdzie trafiają one dzisiaj, i dopiero potem je porządkują.",
      },
      {
        q: "Czy to działa z moją stroną?",
        a: "Tak, o ile kontakty przychodzą kanałem, który da się połączyć: formularzem e-mailowym lub zewnętrznym, czatem, przez WhatsApp albo media społecznościowe. Nie masz pewności? Sprawdzimy to razem podczas rozmowy.",
      },
      {
        q: "Czy dane są przetwarzane zgodnie z GDPR?",
        a: "Dane pozostają Twoje, zapisane na Twoim koncie, a cele ich przetwarzania są jasno określone. Przetwarzanie odbywa się zgodnie z ustawieniami, które wybierzesz dla swojej firmy.",
      },
      {
        q: "Ile trwa konfiguracja?",
        a: "Połączenie pierwszego źródła zajmuje kilka minut. Potem dopracujesz reguły, obserwując, jak napływają prawdziwe kontakty.",
      },
    ],
    ctaTitle: "Przestań gonić za kontaktami",
    ctaText:
      "Połącz pierwsze źródło i zobacz, jak leady przychodzą uporządkowane, z kontekstem gotowym dla osoby, która odpowiada.",
    ctaPrimary: "Zacznij bezpłatnie",
    ctaSecondary: "Porozmawiaj z nami",
  },
  "product-support": {
    navTitle: "Pomoc w sprawie produktów i zamówień",
    navText: "Odpowiadaj na pytania o produkty i zamówienia 24/7.",
    metaTitle: "Pomoc w sprawie produktów i zamówień 24/7 | AgentCloud",
    metaDescription:
      "Automatyczne odpowiedzi na pytania o produkty, wysyłkę, zwroty i zamówienia — zawsze na podstawie prawdziwych danych sklepu, a w ważnych sprawach z pomocą człowieka.",
    badge: "Rozwiązanie · Wsparcie",
    title: "Obsługa klienta",
    titleAccent: "przez całą dobę",
    subtitle:
      "Agenci odpowiadają na powtarzalne pytania o produkty, wysyłkę i zamówienia na podstawie prawdziwych danych sklepu — a gdy sytuacja tego wymaga, przekazują rozmowę człowiekowi.",
    challengeTitle: "Ile kosztują powtarzalne pytania",
    challengeText:
      "To samo pytanie przychodzi dziesięć razy dziennie, o każdej porze, a właściwa odpowiedź jest zawsze taka sama — tyle że pisanie jej ręcznie zabiera czas potrzebny na wszystko inne.",
    challengePoints: [
      "„Gdzie jest moje zamówienie?” powtarzane dziesiątki razy w tygodniu",
      "Pytania o rozmiary, zgodność i materiały, na które za pierwszym razem pada błędna odpowiedź",
      "Wiadomości wysłane po godzinach pracy, które czekają do rana",
    ],
    stepsTitle: "Jak to działa, krok po kroku",
    steps: [
      {
        title: "Połącz kanały",
        text: "Czat na stronie, e-mail i WhatsApp tworzą jedną kolejkę: klient pisze tam, gdzie mu wygodnie, a Ty masz wszystko w jednym miejscu.",
      },
      {
        title: "Przekaż agentom swoje materiały",
        text: "Katalog, strony pomocy, zasady wysyłki i zwrotów: odpowiedzi pochodzą właśnie stamtąd, a nie z ogólnych domysłów.",
      },
      {
        title: "Odpowiedzi na prawdziwych danych",
        text: "„Zamówienie 1042 wysłano wczoraj, dotrze w czwartek”: agenci sprawdzają w Shopify, zamiast zgadywać.",
      },
      {
        title: "Człowiek wkracza, gdy trzeba",
        text: "Reklamacje, wyjątki i delikatne sprawy trafiają do człowieka razem z całym kontekstem: nic nie ginie po drodze.",
      },
    ],
    featuresTitle: "Wszystko, co zrobi dla Ciebie",
    features: [
      {
        title: "Odpowiedzi o produktach",
        text: "Dostępność, rozmiary, materiały i zgodność na podstawie danych z katalogu, zawsze aktualnych.",
      },
      {
        title: "Śledzenie zamówień",
        text: "Status, wysyłka i dostawa sprawdzane bezpośrednio w sklepie, bez ręcznego kopiowania.",
      },
      {
        title: "Zwroty towaru i pieniędzy",
        text: "Wyjaśnia procedurę krok po kroku zgodnie z Twoimi zasadami i w razie potrzeby przygotowuje dokumenty.",
      },
      {
        title: "Zawsze dostępny",
        text: "Noce, weekendy i okresy wzmożonego ruchu: kolejka nie rośnie, gdy zespół odpoczywa.",
      },
      {
        title: "Przekazanie człowiekowi",
        text: "Gdy sprawa jest ważna, rozmowę przejmuje człowiek i od razu widzi jej pełną historię.",
      },
      {
        title: "Podsumowania tematów",
        text: "Zobacz, które pytania powtarzają się najczęściej: to najlepsza wskazówka, jak ulepszyć strony produktów i FAQ.",
      },
    ],
    integrationsTitle: "Łączy się z Twoimi narzędziami",
    integrationsText:
      "Odpowiedzi powstają na podstawie danych sklepu i trafiają tam, gdzie klienci już piszą, a zespół jest na bieżąco dzięki wewnętrznym kanałom.",
    integrations: ["Shopify", "Gmail", "WhatsApp", "Slack", "Google Sheets", "Notion"],
    agentsTitle: "Agenci do tego rozwiązania",
    agentsText:
      "support-agent do pytań, order-shipping-manager do zamówień: razem rozładowują większość kolejki.",
    faqTitle: "Najczęściej zadawane pytania",
    faq: [
      {
        q: "Czy agent zmyśla odpowiedzi?",
        a: "Nie: informacje o zamówieniach i dostępności pobiera z Twojego sklepu. Jeśli czegoś tam nie ma, mówi o tym wprost, zamiast improwizować.",
      },
      {
        q: "Czy poradzi sobie z reklamacjami i delikatnymi sytuacjami?",
        a: "Prowadzi je do granicy, którą wyznaczysz, a potem przekazuje człowiekowi z pełną historią: klient nie musi niczego powtarzać.",
      },
      {
        q: "W ilu językach odpowiada?",
        a: "W języku klienta: agent go rozpoznaje i odpowiada w tym samym — to przydatne, jeśli sprzedajesz także za granicę.",
      },
      {
        q: "Ile kosztuje odpowiadanie na te wszystkie pytania?",
        a: "To zależy od planu: każde uruchomienie zużywa tokeny z puli Twojej subskrypcji, a limit bezpieczeństwa chroni przed niespodziankami.",
      },
    ],
    ctaTitle: "Kolejka, która sama się rozładowuje",
    ctaText:
      "Włącz automatyczne wsparcie i zostaw zespołowi tylko te rozmowy, w których potrzebny jest człowiek.",
    ctaPrimary: "Zacznij bezpłatnie",
    ctaSecondary: "Porozmawiaj z nami",
  },
  "lead-qualification": {
    navTitle: "Kwalifikacja leadów",
    navText: "Uzupełniaj dane kontaktów i powiadamiaj sprzedaż z właściwym kontekstem.",
    metaTitle: "Kwalifikacja leadów: kontakty gotowe dla sprzedaży | AgentCloud",
    metaDescription:
      "Kontakty uporządkowane według priorytetu, z kontekstem i następnym krokiem: sprzedaż zajmuje się tylko leadami gotowymi do rozmowy.",
    badge: "Rozwiązanie · Sprzedaż",
    title: "Więcej gotowych leadów,",
    titleAccent: "mniej straconego czasu",
    subtitle:
      "Agenci oceniają szanse każdego kontaktu, uzupełniają jego kartę o kontekst i powiadamiają handlowca we właściwym momencie — żaden lead nie zostaje w zawieszeniu.",
    challengeTitle: "Gdzie sprzedaż traci tempo",
    challengeText:
      "Rzadko brakuje samych kontaktów. Brakuje wiedzy, którymi zająć się najpierw i dlaczego, więc wszystkie są traktowane jednakowo — albo dostają odpowiedź za późno.",
    challengePoints: [
      "Każdy lead traktowany tak samo, niezależnie od jakości",
      "Puste karty kontaktów: handlowiec nie wie, skąd wzięła się dana osoba",
      "Gorący kontakt odkryty kilka dni po zgłoszeniu",
    ],
    stepsTitle: "Jak to działa, krok po kroku",
    steps: [
      {
        title: "Przychodzi kontakt",
        text: "Z formularza, czatu, e-maila lub polecenia: trafia do lejka z całym kontekstem kanału, z którego pochodzi.",
      },
      {
        title: "Uzupełnianie i weryfikacja",
        text: "Agent dopisuje do karty publicznie dostępne informacje, usuwa duplikaty i łączy kontakt z otwartymi rozmowami.",
      },
      {
        title: "Ocena i priorytet",
        text: "Według Twoich reguł każdy lead otrzymuje priorytet: wiesz, co wymaga uwagi dziś, a co może poczekać.",
      },
      {
        title: "Powiadomienie z kontekstem",
        text: "Handlowiec dostaje kontakt z podsumowaniem, historią i sugerowanym następnym krokiem: od początku zna sytuację.",
      },
    ],
    featuresTitle: "Wszystko, co zrobi dla Ciebie",
    features: [
      {
        title: "Uzupełnianie kart",
        text: "Stanowisko, firma i kontekst są na karcie, zanim handlowiec zacznie rozmowę.",
      },
      {
        title: "Ocena leadów",
        text: "Jasne reguły ustalania priorytetów, które zmienisz, gdy tylko zmieni się profil Twojego idealnego klienta.",
      },
      {
        title: "Podsumowania rozmów",
        text: "O co pytano, co ustalono, czego brakuje: jeden akapit do przeczytania w dziesięć sekund.",
      },
      {
        title: "Następny krok",
        text: "Każdy kontakt ma sugerowany następny krok, więc żaden lead nie utknie bez powodu.",
      },
      {
        title: "Powiadomienia na czas",
        text: "Slack lub e-mail do właściwego handlowca, od razu z kontekstem: koniec z „później podeślę Ci ten kontakt”.",
      },
      {
        title: "Historia i przejrzystość",
        text: "Każdy krok jest zapisywany: wiesz, dlaczego priorytet leada wzrósł lub spadł.",
      },
    ],
    integrationsTitle: "Łączy się z Twoimi narzędziami",
    integrationsText:
      "Kontakty napływają z kanałów pozyskiwania, a priorytety trafiają do CRM i kanałów zespołu sprzedaży.",
    integrations: ["HubSpot", "Google Sheets", "Gmail", "Slack", "Notion", "WhatsApp"],
    agentsTitle: "Agenci do tego rozwiązania",
    agentsText:
      "crm-agent do kart i powiadomień, lead-capture do zbierania: duet, który doprowadza kontakty do celu.",
    faqTitle: "Najczęściej zadawane pytania",
    faq: [
      {
        q: "Na jakiej podstawie oceniacie, które leady są lepsze?",
        a: "Według reguł, które ustalasz (branża, wielkość firmy, okazane zainteresowanie, źródło) i możesz zmienić w każdej chwili: bez czarnej skrzynki.",
      },
      {
        q: "Czy połączy się z CRM, którego już używam?",
        a: "Tak, integracja z HubSpot jest gotowa, a dane pozostają dostępne w arkuszach i bazach danych. Używasz czegoś innego? Sprawdzimy razem, jak to połączyć.",
      },
      {
        q: "Czy handlowiec może przeoczyć kontakt?",
        a: "Nie: każdy kontakt pozostaje w lejku ze swoim priorytetem. Powiadomienia po prostu wysuwają najgorętsze na początek.",
      },
      {
        q: "Czy agent potrzebuje okresu nauki?",
        a: "Nie, ale w pierwszych dniach warto razem przejrzeć priorytety: kilka poprawek wystarczy, by reguły naprawdę pasowały do Twojego rynku.",
      },
    ],
    ctaTitle: "Przekazuj sprzedaży tylko gotowe leady",
    ctaText:
      "Włącz kwalifikację, a agenci co rano wskażą, od czego zacząć.",
    ctaPrimary: "Zacznij bezpłatnie",
    ctaSecondary: "Porozmawiaj z nami",
  },
};

export default copy;
