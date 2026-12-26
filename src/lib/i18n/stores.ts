/** Negozi Shopify collegati e quello su cui lavorano gli agenti (pagina Connessioni). */

import { DEFAULT_LOCALE, type Locale } from "./constants";

export type StoresCopy = {
  title: string;
  hint: string;
  inUse: string;
  use: string;
  address: string;
  connect: string;
  upgrade: string;
  error: string;
};

const COPY: Record<Locale, StoresCopy> = {
  it: {
    title: "I tuoi negozi Shopify",
    hint: "Gli agenti e le automazioni lavorano sul negozio in uso. Puoi cambiarlo quando vuoi.",
    inUse: "In uso",
    use: "Usa questo",
    address: "Indirizzo del negozio",
    connect: "Collega un altro negozio",
    upgrade: "Con il piano Max colleghi tutti i negozi che vuoi.",
    error: "Non è stato possibile cambiare negozio. Riprova.",
  },
  en: {
    title: "Your Shopify stores",
    hint: "Agents and automations work on the store in use. You can switch at any time.",
    inUse: "In use",
    use: "Use this one",
    address: "Store address",
    connect: "Connect another store",
    upgrade: "With the Max plan you can connect as many stores as you like.",
    error: "Couldn't switch store. Try again.",
  },
  es: {
    title: "Tus tiendas Shopify",
    hint: "Los agentes y las automatizaciones trabajan en la tienda en uso. Puedes cambiarla cuando quieras.",
    inUse: "En uso",
    use: "Usar esta",
    address: "Dirección de la tienda",
    connect: "Conectar otra tienda",
    upgrade: "Con el plan Max conectas todas las tiendas que quieras.",
    error: "No se pudo cambiar de tienda. Inténtalo de nuevo.",
  },
  de: {
    title: "Deine Shopify-Shops",
    hint: "Agenten und Automatisierungen arbeiten im aktiven Shop. Du kannst jederzeit wechseln.",
    inUse: "Aktiv",
    use: "Diesen nutzen",
    address: "Shop-Adresse",
    connect: "Weiteren Shop verbinden",
    upgrade: "Mit dem Max-Tarif verbindest du beliebig viele Shops.",
    error: "Shop-Wechsel fehlgeschlagen. Versuch es erneut.",
  },
  fr: {
    title: "Vos boutiques Shopify",
    hint: "Les agents et les automatisations travaillent sur la boutique active. Vous pouvez en changer à tout moment.",
    inUse: "Active",
    use: "Utiliser celle-ci",
    address: "Adresse de la boutique",
    connect: "Connecter une autre boutique",
    upgrade: "Avec le forfait Max, connectez autant de boutiques que vous voulez.",
    error: "Impossible de changer de boutique. Réessayez.",
  },
  zh: {
    title: "你的 Shopify 店铺",
    hint: "智能体和自动化会在当前店铺中工作。你可以随时切换。",
    inUse: "使用中",
    use: "使用此店铺",
    address: "店铺地址",
    connect: "连接另一家店铺",
    upgrade: "Max 套餐可连接任意数量的店铺。",
    error: "无法切换店铺，请重试。",
  },
  ja: {
    title: "Shopify ストア",
    hint: "エージェントと自動化は使用中のストアで動作します。いつでも切り替えられます。",
    inUse: "使用中",
    use: "このストアを使う",
    address: "ストアのアドレス",
    connect: "別のストアを接続",
    upgrade: "Max プランならストアをいくつでも接続できます。",
    error: "ストアを切り替えられませんでした。もう一度お試しください。",
  },
  ru: {
    title: "Ваши магазины Shopify",
    hint: "Агенты и автоматизации работают с активным магазином. Его можно сменить в любой момент.",
    inUse: "Активен",
    use: "Выбрать этот",
    address: "Адрес магазина",
    connect: "Подключить ещё магазин",
    upgrade: "На тарифе Max можно подключить сколько угодно магазинов.",
    error: "Не удалось сменить магазин. Повторите попытку.",
  },
  fi: {
    title: "Shopify-kauppasi",
    hint: "Agentit ja automaatiot työskentelevät käytössä olevassa kaupassa. Voit vaihtaa sitä milloin vain.",
    inUse: "Käytössä",
    use: "Käytä tätä",
    address: "Kaupan osoite",
    connect: "Yhdistä toinen kauppa",
    upgrade: "Max-paketilla voit yhdistää niin monta kauppaa kuin haluat.",
    error: "Kaupan vaihto ei onnistunut. Yritä uudelleen.",
  },
  ro: {
    title: "Magazinele tale Shopify",
    hint: "Agenții și automatizările lucrează pe magazinul în uz. Îl poți schimba oricând.",
    inUse: "În uz",
    use: "Folosește-l pe acesta",
    address: "Adresa magazinului",
    connect: "Conectează alt magazin",
    upgrade: "Cu planul Max conectezi oricâte magazine vrei.",
    error: "Nu s-a putut schimba magazinul. Încearcă din nou.",
  },
  hu: {
    title: "Shopify-boltjaid",
    hint: "Az ügynökök és automatizálások a használatban lévő bolttal dolgoznak. Bármikor válthatsz.",
    inUse: "Használatban",
    use: "Ezt használom",
    address: "A bolt címe",
    connect: "Másik bolt csatlakoztatása",
    upgrade: "A Max csomaggal annyi boltot csatlakoztatsz, amennyit szeretnél.",
    error: "Nem sikerült boltot váltani. Próbáld újra.",
  },
  ar: {
    title: "متاجر Shopify الخاصة بك",
    hint: "يعمل الوكلاء والأتمتة على المتجر المستخدم حاليًا. يمكنك تغييره في أي وقت.",
    inUse: "قيد الاستخدام",
    use: "استخدم هذا المتجر",
    address: "عنوان المتجر",
    connect: "ربط متجر آخر",
    upgrade: "مع خطة Max يمكنك ربط أي عدد من المتاجر.",
    error: "تعذّر تغيير المتجر. حاول مرة أخرى.",
  },
  sk: {
    title: "Tvoje obchody Shopify",
    hint: "Agenti a automatizácie pracujú s používaným obchodom. Môžeš ho kedykoľvek zmeniť.",
    inUse: "Používa sa",
    use: "Použiť tento",
    address: "Adresa obchodu",
    connect: "Pripojiť ďalší obchod",
    upgrade: "S plánom Max pripojíš toľko obchodov, koľko chceš.",
    error: "Obchod sa nepodarilo zmeniť. Skús to znova.",
  },
  pl: {
    title: "Twoje sklepy Shopify",
    hint: "Agenci i automatyzacje pracują na używanym sklepie. Możesz go zmienić w każdej chwili.",
    inUse: "W użyciu",
    use: "Użyj tego",
    address: "Adres sklepu",
    connect: "Połącz kolejny sklep",
    upgrade: "W planie Max połączysz dowolną liczbę sklepów.",
    error: "Nie udało się zmienić sklepu. Spróbuj ponownie.",
  },
  el: {
    title: "Τα καταστήματά σου Shopify",
    hint: "Οι πράκτορες και οι αυτοματισμοί δουλεύουν στο κατάστημα σε χρήση. Μπορείς να το αλλάξεις όποτε θέλεις.",
    inUse: "Σε χρήση",
    use: "Χρήση αυτού",
    address: "Διεύθυνση καταστήματος",
    connect: "Σύνδεση άλλου καταστήματος",
    upgrade: "Με το πλάνο Max συνδέεις όσα καταστήματα θέλεις.",
    error: "Δεν ήταν δυνατή η αλλαγή καταστήματος. Δοκίμασε ξανά.",
  },
};

export function storesCopy(locale: string): StoresCopy {
  return COPY[locale as Locale] ?? COPY[DEFAULT_LOCALE];
}
