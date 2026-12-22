import type { AssistantSettingsCopy } from "../../assistant-settings";

const copy: AssistantSettingsCopy = {
  tab: "Avustaja",
  intro: "Miten avustaja toimii keskustelussa: kenen kanssa aloitat, miten ja millä kielellä se kirjoittaa ja milloin se kysyy ensin.",
  defaultAgentTitle: "Oletusagentti",
  defaultAgentHint: "Uusissa keskusteluissa tämä agentti on valmiiksi valittuna.",
  defaultAgentNone: "Ei mitään: yleinen avustaja",
  toneTitle: "Vastausten sävy",
  toneHint: "Koskee kaikkia keskusteluja ja agentteja. Asiakkaille suunnatuissa teksteissä käytetään edelleen Business Brainiin määrittämääsi brändin äänensävyä.",
  tones: {
    auto: { name: "Automaattinen", desc: "Avustaja valitsee sävyn pyynnön perusteella.", sample: "Tässä eilisten tilausten yhteenveto ja kaksi tarkistettavaa asiaa." },
    professional: { name: "Ammattimainen", desc: "Selkeä ja jäsennelty, ei emojeja.", sample: "Alla on eilisten tilausten yhteenveto. Kaksi tilausta vaatii tarkistuksen." },
    friendly: { name: "Ystävällinen", desc: "Lämmin ja suora, kuin työkaveri.", sample: "Näin eilen meni! Vain kaksi tilausta, jotka katsotaan yhdessä läpi." },
    concise: { name: "Ytimekäs", desc: "Vastaus ensin, ei johdantoa.", sample: "Eilen: 42 tilausta, 2 tarkistettavaa (#1081, #1094)." },
    formal: { name: "Muodollinen", desc: "Kohtelias ja huomaavainen.", sample: "Ohessa eilisten tilausten yhteenveto. Pyydämme teitä tarkistamaan kaksi tilausta." },
  },
  languageTitle: "Vastausten kieli",
  languageHint: "Ei riipu käyttöliittymän kielestä.",
  languageAuto: "Kieli, jolla kirjoitan",
  confirmTitle: "Vahvistus ennen toimintoa",
  confirmHint: "Keskustelussa pyydät toimintoa itse. Tässä valitset, milloin avustaja pysähtyy ja kysyy ”Jatketaanko?”.",
  confirms: {
    default: { name: "Vain muokkauksista ja arkaluonteisista lähetyksistä", desc: "Kysyy ennen olemassa olevien dokumenttien muuttamista, kampanjoiden lähettämistä ja koodin kirjoittamista." },
    external: { name: "Ennen jokaista toimintoa AgentCloudin ulkopuolella", desc: "Myös sähköpostit, kaupan tilaukset ja tuotteet, kalenteri, laskut ja some-julkaisut. Tiedostot luodaan edelleen heti." },
    always: { name: "Ennen jokaista toimintoa", desc: "Pysähtyy myös ennen tiedostojen ja dokumenttien luomista." },
  },
  contextTitle: "Yrityksen konteksti",
  contextHint: "Brändi, tarjonta ja asiakkaat: avustaja pitää ne mielessä jokaisessa keskustelussa.",
  contextEmpty: "Ei vielä täytetty. Kaksi minuuttia, ja vastaukset sopivat juuri sinun yrityksellesi.",
  contextEdit: "Avaa Business Brain",
  contextSet: "Määritetty brändille {brand}",
  saved: "Tallennettu",
  saveError: "Ei tallennettu: tarkista yhteys ja yritä uudelleen.",
  signInHint: "Kirjaudu sisään, niin nämä asetukset tallentuvat tilillesi.",
};

export default copy;
