import type { HelpCopy } from "../../help";

const copy: HelpCopy = {
  badge: "Ohjekeskus ja dokumentaatio",
  title: "Miten voimme auttaa tänään?",
  subtitle:
    "Löydä pikaoppaita ja vastauksia yleisiin kysymyksiin tai ota yhteyttä suoraan tiimiimme.",
  searchPlaceholder: "Hae aihetta, integraatiota, krediittejä...",
  clear: "Tyhjennä",
  faqTitle: "Usein kysytyt kysymykset",
  faqSubtitle: "Vastaukset yleisimpiin kysymyksiin",
  filteredBy: "Suodatus: {category}",
  showAll: "Näytä kaikki",
  noResults: "Ei tuloksia",
  noResultsHint: "Kokeile toista hakusanaa tai selaa yllä olevia aihealueita.",
  contactTitle: "Etkö löytänyt etsimääsi?",
  contactText:
    "Kirjoita meille: vastaamme yhden arkipäivän kuluessa käyttöönottoa, teknisiä ongelmia ja kaupallisia asioita koskeviin kysymyksiin.",
  contactCta: "Ota yhteyttä tukeen",
  plansCta: "Katso paketit",
  categories: {
    "getting-started": {
      title: "Näin pääset alkuun",
      desc: "Pikaopas AgentCloudin käytön aloittamiseen ja työtilan käyttöönottoon.",
    },
    agents: {
      title: "AI-agentit",
      desc: "Agenttien mukautus, ohjeet, itsenäisyys ja hallinta.",
    },
    integrations: {
      title: "Integraatiot",
      desc: "Yhdistä Shopify, Google, Slack, HubSpot ja muut tuetut työkalut.",
    },
    credits: {
      title: "Paketit ja krediitit",
      desc: "Laskutus, päivitykset, krediittien käyttö ja tilauksen hallinta.",
    },
    api: {
      title: "API ja kehittäjät",
      desc: "Mitä on saatavilla nyt ja miten räätälöityjä integraatioita pyydetään.",
    },
    security: {
      title: "Turvallisuus ja tietosuoja",
      desc: "Tietojen suojaus, GDPR, käyttöoikeuksien hallinta ja salaus.",
    },
  },
  faqs: [
    {
      category: "getting-started",
      q: "Mikä AgentCloud on ja miten se toimii?",
      a: "AgentCloud on käyttövalmiiden AI-agenttien alusta myyntiin, asiakaspalveluun, markkinointiin ja operaatioihin. Jokainen agentti on erikoistunut tiettyihin tehtäviin ja yhdistyy työkaluihin, joita jo käytät, kuten Shopify, Gmail, Google Calendar, Slack ja HubSpot.",
    },
    {
      category: "getting-started",
      q: "Miten aktivoin ensimmäisen agenttini?",
      a: "Luo tili, valitse agentti valikoimasta, yhdistä tarvitsemasi integraatiot ja käy läpi ohjattu käyttöönotto. Koodia ei tarvita: yhdistät kauppasi noin 5 minuutissa, ja agentti on heti käytössä.",
    },
    {
      category: "agents",
      q: "Miten mukautan agentin ohjeita ja itsenäisyyttä?",
      a: "Agentin sivulla ja asetuksissa voit määrittää ohjeet, sävyn ja itsenäisyyden tason. Tietoja muuttavat toiminnot voivat vaatia hyväksyntäsi ennen suorittamista.",
    },
    {
      category: "agents",
      q: "Voiko agentti analysoida kilpailijoitani ja etsiä minulle uusia asiakkaita?",
      a: "Kyllä. Research Agent tutkii verkossa oman alasi kilpailijoita: hintoja, palveluja ja arvosteluja, ja jokaisella luvulla on lähde. Se voi myös etsiä mahdollisia asiakkaita ja saman alan pienyrityksiä yhteistyökumppaneiksi ja antaa sinulle luettelon lähteineen. Sinä päätät, keneen otat yhteyttä, ja lähetät viestin itse.",
    },
    {
      category: "integrations",
      q: "Miten yhdistän Shopifyn tai Google-tilini?",
      a: "Siirry Integraatiot-sivulle, valitse palvelu ja valtuuta käyttö OAuthilla. Jokainen yhteys on salattu, ja sen voi perua yhdellä napsautuksella. Ajantasainen luettelo ja tilat näkyvät Integraatiot-sivulla.",
    },
    {
      category: "credits",
      q: "Miten krediitit toimivat?",
      a: "Maksullisiin paketteihin sisältyy kuukausittainen krediittikiintiö. Free-paketti on 7 päivän kokeilu, jossa on 1 000 krediittiä kaikkien agenttien yhteiseen käyttöön. Kokeilun jälkeen jatkat Free-paketissa avustajan kanssa, 50 krediittiä päivässä. Tilivalikosta näet jäljellä olevat krediitit ja voit siirtyä suurempaan pakettiin tai ostaa lisäkrediittejä.",
    },
    {
      category: "security",
      q: "Ovatko tietoni ja keskusteluni suojattuja?",
      a: "Kyllä: liikenne on salattu, jokainen tili näkee vain omat tietonsa ja yhteydet voi perua. Tietoja ei käytetä julkisten mallien kouluttamiseen. Lisätietoja on tietosuojakäytännössä ja käyttöehdoissa.",
    },
    {
      category: "api",
      q: "Voinko integroida AgentCloudin API-rajapintojen tai webhookien kautta?",
      a: "API-käyttö ja webhookit eivät ole vielä kaikkien saatavilla. Jos tarvitset räätälöidyn integraation, ota yhteyttä lomakkeella: käymme sen läpi kanssasi.",
    },
  ],
};

export default copy;
