/**
 * Testi del pulsante "Installa come App" sotto gli artefatti della chat, in
 * tutte le lingue della piattaforma.
 */

import { DEFAULT_LOCALE, type Locale } from "./constants";

export type ArtifactAppsCopy = {
  install: string;
  installing: string;
  installed: string;
  opening: string;
  noDesktop: string;
  updateDesktop: string;
  /** Chiave = codice d'errore della route; "generic" per tutti gli altri. */
  errors: Record<string, string>;
};

const COPY: Record<Locale, ArtifactAppsCopy> = {
  it: {
    install: "Installa come App",
    installing: "Installazione…",
    installed: "App installata",
    opening: "Sto aprendo AgentCloud per desktop.",
    noDesktop: "Non succede nulla? Scarica l'app desktop",
    updateDesktop: "Aggiorna l'app desktop per installare gli artefatti",
    errors: {
      unauthorized: "Accedi per installare l'artefatto.",
      limit: "Hai raggiunto il numero massimo di app. Disinstallane una dal menu di AgentCloud nella barra di sistema.",
      too_large: "L'artefatto è troppo grande per diventare un'app.",
      generic: "Installazione non riuscita. Riprova tra poco.",
    },
  },
  en: {
    install: "Install as App",
    installing: "Installing…",
    installed: "App installed",
    opening: "Opening AgentCloud for desktop.",
    noDesktop: "Nothing happening? Download the desktop app",
    updateDesktop: "Update the desktop app to install artifacts",
    errors: {
      unauthorized: "Sign in to install the artifact.",
      limit: "You have reached the maximum number of apps. Uninstall one from the AgentCloud menu in the system tray.",
      too_large: "The artifact is too large to become an app.",
      generic: "Installation failed. Try again in a moment.",
    },
  },
  es: {
    install: "Instalar como app",
    installing: "Instalando…",
    installed: "App instalada",
    opening: "Abriendo AgentCloud para escritorio.",
    noDesktop: "¿No pasa nada? Descarga la app de escritorio",
    updateDesktop: "Actualiza la app de escritorio para instalar artefactos",
    errors: {
      unauthorized: "Inicia sesión para instalar el artefacto.",
      limit: "Has alcanzado el número máximo de apps. Desinstala una desde el menú de AgentCloud en la bandeja del sistema.",
      too_large: "El artefacto es demasiado grande para convertirse en una app.",
      generic: "No se pudo instalar. Inténtalo de nuevo en un momento.",
    },
  },
  de: {
    install: "Als App installieren",
    installing: "Wird installiert…",
    installed: "App installiert",
    opening: "AgentCloud für Desktop wird geöffnet.",
    noDesktop: "Passiert nichts? Lade die Desktop-App herunter",
    updateDesktop: "Aktualisiere die Desktop-App, um Artefakte zu installieren",
    errors: {
      unauthorized: "Melde dich an, um das Artefakt zu installieren.",
      limit: "Du hast die maximale Anzahl an Apps erreicht. Deinstalliere eine über das AgentCloud-Menü im Infobereich der Taskleiste.",
      too_large: "Das Artefakt ist zu groß, um eine App zu werden.",
      generic: "Installation fehlgeschlagen. Versuch es gleich noch einmal.",
    },
  },
  fr: {
    install: "Installer comme app",
    installing: "Installation…",
    installed: "App installée",
    opening: "Ouverture de l'app de bureau AgentCloud.",
    noDesktop: "Rien ne se passe ? Téléchargez l'app de bureau",
    updateDesktop: "Mettez à jour l'app de bureau pour installer des artefacts",
    errors: {
      unauthorized: "Connectez-vous pour installer l'artefact.",
      limit: "Vous avez atteint le nombre maximal d'apps. Désinstallez-en une depuis le menu AgentCloud dans la zone de notification.",
      too_large: "L'artefact est trop volumineux pour devenir une app.",
      generic: "L'installation a échoué. Réessayez dans un instant.",
    },
  },
  zh: {
    install: "安装为应用",
    installing: "正在安装…",
    installed: "应用已安装",
    opening: "正在打开 AgentCloud 桌面版。",
    noDesktop: "没有反应？下载桌面应用",
    updateDesktop: "请更新桌面应用以安装作品",
    errors: {
      unauthorized: "请登录后安装作品。",
      limit: "应用数量已达上限。请在系统托盘的 AgentCloud 菜单中卸载一个。",
      too_large: "作品过大，无法转为应用。",
      generic: "安装失败，请稍后重试。",
    },
  },
  ja: {
    install: "アプリとしてインストール",
    installing: "インストール中…",
    installed: "アプリをインストールしました",
    opening: "デスクトップ版 AgentCloud を開いています。",
    noDesktop: "何も起こりませんか？デスクトップアプリをダウンロード",
    updateDesktop: "アーティファクトをインストールするには、デスクトップアプリを更新してください",
    errors: {
      unauthorized: "アーティファクトをインストールするには、ログインしてください。",
      limit: "アプリ数が上限に達しました。システムトレイの AgentCloud メニューからいずれかをアンインストールしてください。",
      too_large: "アーティファクトが大きすぎるため、アプリにできません。",
      generic: "インストールに失敗しました。しばらくしてからもう一度お試しください。",
    },
  },
  ru: {
    install: "Установить как приложение",
    installing: "Установка…",
    installed: "Приложение установлено",
    opening: "Открываем AgentCloud для компьютера.",
    noDesktop: "Ничего не происходит? Скачайте приложение для компьютера",
    updateDesktop: "Обновите приложение для компьютера, чтобы устанавливать артефакты",
    errors: {
      unauthorized: "Войдите, чтобы установить артефакт.",
      limit: "Вы достигли максимального числа приложений. Удалите одно из них через меню AgentCloud в системном трее.",
      too_large: "Артефакт слишком большой, чтобы стать приложением.",
      generic: "Не удалось установить. Повторите попытку чуть позже.",
    },
  },
  fi: {
    install: "Asenna sovelluksena",
    installing: "Asennetaan…",
    installed: "Sovellus asennettu",
    opening: "Avataan AgentCloudin työpöytäsovellusta.",
    noDesktop: "Eikö mitään tapahdu? Lataa työpöytäsovellus",
    updateDesktop: "Päivitä työpöytäsovellus, jotta voit asentaa artefakteja",
    errors: {
      unauthorized: "Kirjaudu sisään, jotta voit asentaa artefaktin.",
      limit: "Sovellusten enimmäismäärä on täynnä. Poista jokin niistä ilmaisinalueen AgentCloud-valikosta.",
      too_large: "Artefakti on liian suuri sovellukseksi.",
      generic: "Asennus epäonnistui. Yritä hetken kuluttua uudelleen.",
    },
  },
  ro: {
    install: "Instalează ca aplicație",
    installing: "Se instalează…",
    installed: "Aplicație instalată",
    opening: "Se deschide AgentCloud pentru desktop.",
    noDesktop: "Nu se întâmplă nimic? Descarcă aplicația pentru desktop",
    updateDesktop: "Actualizează aplicația pentru desktop ca să instalezi artefacte",
    errors: {
      unauthorized: "Conectează-te pentru a instala artefactul.",
      limit: "Ai atins numărul maxim de aplicații. Dezinstalează una din meniul AgentCloud din bara de sistem.",
      too_large: "Artefactul este prea mare pentru a deveni aplicație.",
      generic: "Instalarea nu a reușit. Încearcă din nou în scurt timp.",
    },
  },
  hu: {
    install: "Telepítés alkalmazásként",
    installing: "Telepítés…",
    installed: "Alkalmazás telepítve",
    opening: "Megnyílik az asztali AgentCloud.",
    noDesktop: "Nem történik semmi? Töltsd le az asztali alkalmazást",
    updateDesktop: "Az artefaktumok telepítéséhez frissítsd az asztali alkalmazást",
    errors: {
      unauthorized: "Az artefaktum telepítéséhez jelentkezz be.",
      limit: "Elérted az alkalmazások maximális számát. Távolíts el egyet a rendszertálcán lévő AgentCloud menüből.",
      too_large: "Az artefaktum túl nagy ahhoz, hogy alkalmazás legyen belőle.",
      generic: "A telepítés nem sikerült. Próbáld újra kicsit később.",
    },
  },
  ar: {
    install: "تثبيت كتطبيق",
    installing: "جارٍ التثبيت…",
    installed: "تم تثبيت التطبيق",
    opening: "جارٍ فتح AgentCloud لسطح المكتب.",
    noDesktop: "لا يحدث شيء؟ نزّل تطبيق سطح المكتب",
    updateDesktop: "حدّث تطبيق سطح المكتب لتثبيت العناصر",
    errors: {
      unauthorized: "سجّل الدخول لتثبيت العنصر.",
      limit: "لقد بلغت الحد الأقصى لعدد التطبيقات. أزل أحدها من قائمة AgentCloud في علبة النظام.",
      too_large: "العنصر كبير جدًا ولا يمكن تحويله إلى تطبيق.",
      generic: "تعذّر التثبيت. حاول مجددًا بعد قليل.",
    },
  },
  sk: {
    install: "Nainštalovať ako aplikáciu",
    installing: "Inštaluje sa…",
    installed: "Aplikácia je nainštalovaná",
    opening: "Otvára sa AgentCloud pre desktop.",
    noDesktop: "Nič sa nedeje? Stiahni si desktopovú aplikáciu",
    updateDesktop: "Ak chceš inštalovať artefakty, aktualizuj desktopovú aplikáciu",
    errors: {
      unauthorized: "Ak chceš artefakt nainštalovať, prihlás sa.",
      limit: "Máš už maximálny počet aplikácií. Jednu odinštaluj v ponuke AgentCloud na systémovej lište.",
      too_large: "Artefakt je príliš veľký na to, aby sa stal aplikáciou.",
      generic: "Inštalácia zlyhala. Skús to o chvíľu znova.",
    },
  },
  pl: {
    install: "Zainstaluj jako aplikację",
    installing: "Instalowanie…",
    installed: "Aplikacja zainstalowana",
    opening: "Otwieram aplikację desktopową AgentCloud.",
    noDesktop: "Nic się nie dzieje? Pobierz aplikację desktopową",
    updateDesktop: "Zaktualizuj aplikację desktopową, aby instalować artefakty",
    errors: {
      unauthorized: "Zaloguj się, aby zainstalować artefakt.",
      limit: "Masz już maksymalną liczbę aplikacji. Odinstaluj jedną z nich w menu AgentCloud w zasobniku systemowym.",
      too_large: "Artefakt jest zbyt duży, aby stać się aplikacją.",
      generic: "Instalacja nie powiodła się. Spróbuj ponownie za chwilę.",
    },
  },
  el: {
    install: "Εγκατάσταση ως εφαρμογή",
    installing: "Εγκατάσταση…",
    installed: "Η εφαρμογή εγκαταστάθηκε",
    opening: "Ανοίγει το AgentCloud για υπολογιστή.",
    noDesktop: "Δεν συμβαίνει τίποτα; Κατέβασε την εφαρμογή υπολογιστή",
    updateDesktop: "Ενημέρωσε την εφαρμογή υπολογιστή για να εγκαθιστάς artifact",
    errors: {
      unauthorized: "Συνδέσου για να εγκαταστήσεις το artifact.",
      limit: "Έφτασες τον μέγιστο αριθμό εφαρμογών. Απεγκατάστησε μία από το μενού του AgentCloud στην περιοχή ειδοποιήσεων.",
      too_large: "Το artifact είναι πολύ μεγάλο για να γίνει εφαρμογή.",
      generic: "Η εγκατάσταση απέτυχε. Δοκίμασε ξανά σε λίγο.",
    },
  },
};

export function artifactAppsCopy(locale: string): ArtifactAppsCopy {
  return COPY[locale as Locale] ?? COPY[DEFAULT_LOCALE];
}
