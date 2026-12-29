/** Impostazioni dell'attività: scheda delle impostazioni, pagina account e Business Brain. */
import { fillLocales } from "./fallback";

export const BUSINESS_SETTINGS_COPY = fillLocales<{ tab: string; hint: string; invalidWebsite: string }>({
  it: { tab: "Attività", hint: "Nome, sito e tutto quello che gli agenti devono sapere della tua attività.", invalidWebsite: "Controlla l'indirizzo del sito: per esempio www.tuosito.it" },
  en: { tab: "Business", hint: "Name, website and everything agents need to know about your business.", invalidWebsite: "Check the website address: for example www.yoursite.com" },
  es: { tab: "Negocio", hint: "Nombre, sitio web y todo lo que los agentes deben saber de tu negocio.", invalidWebsite: "Revisa la dirección del sitio: por ejemplo www.tusitio.com" },
  fr: { tab: "Activité", hint: "Nom, site et tout ce que les agents doivent savoir sur votre activité.", invalidWebsite: "Vérifiez l'adresse du site : par exemple www.votresite.fr" },
  de: { tab: "Unternehmen", hint: "Name, Website und alles, was Agenten über dein Unternehmen wissen müssen.", invalidWebsite: "Prüfe die Adresse der Website, zum Beispiel www.deineseite.de" },
  zh: { tab: "业务", hint: "名称、网站，以及智能体需要了解的一切业务信息。", invalidWebsite: "请检查网站地址，例如 www.yoursite.com" },
  ja: { tab: "ビジネス", hint: "名前、サイト、そしてエージェントが知っておくべきビジネスの情報。", invalidWebsite: "サイトのアドレスを確認してください（例：www.yoursite.com）" },
  ru: { tab: "Бизнес", hint: "Название, сайт и всё, что агентам нужно знать о вашем бизнесе.", invalidWebsite: "Проверьте адрес сайта, например www.yoursite.com" },
  fi: { tab: "Yritys", hint: "Nimi, verkkosivusto ja kaikki, mitä agenttien pitää tietää yrityksestäsi.", invalidWebsite: "Tarkista sivuston osoite, esimerkiksi www.yoursite.com" },
  ro: { tab: "Afacere", hint: "Numele, site-ul și tot ce trebuie să știe agenții despre afacerea ta.", invalidWebsite: "Verifică adresa site-ului, de exemplu www.yoursite.com" },
  hu: { tab: "Vállalkozás", hint: "Név, webhely és minden, amit az ügynököknek tudniuk kell a vállalkozásodról.", invalidWebsite: "Ellenőrizd a webhely címét, például www.yoursite.com" },
  ar: { tab: "النشاط التجاري", hint: "الاسم والموقع وكل ما يجب أن يعرفه الوكلاء عن نشاطك.", invalidWebsite: "تحقق من عنوان الموقع، مثل www.yoursite.com" },
  sk: { tab: "Firma", hint: "Názov, web a všetko, čo majú agenti vedieť o tvojej firme.", invalidWebsite: "Skontroluj adresu webu, napríklad www.yoursite.com" },
  pl: { tab: "Firma", hint: "Nazwa, strona i wszystko, co agenci powinni wiedzieć o Twojej firmie.", invalidWebsite: "Sprawdź adres strony, na przykład www.yoursite.com" },
  el: { tab: "Επιχείρηση", hint: "Όνομα, ιστότοπος και όλα όσα πρέπει να ξέρουν οι πράκτορες για την επιχείρησή σου.", invalidWebsite: "Έλεγξε τη διεύθυνση του ιστότοπου, π.χ. www.yoursite.com" },
});
