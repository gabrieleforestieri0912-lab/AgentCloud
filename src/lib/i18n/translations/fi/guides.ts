import type { IntegrationGuide } from "../../../integrations/guides";

const GOOGLE_UNVERIFIED = "Jos Google varoittaa vahvistamattomasta sovelluksesta, valitse ”Lisäasetukset” → ”Siirry: AgentCloud” (Advanced → Go to AgentCloud), niin voit jatkaa turvallisesti.";

const copy: Record<string, IntegrationGuide> = {
  shopify: {
    provider: "shopify",
    whatItDoes: "Yhdistä kauppasi: agentti lukee tuotteita, luo ostoskoreja ja tarkistaa tilauksia.",
    time: "2 min",
    steps: [
      { title: "Valmistele", desc: "Pidä kauppasi osoite käsillä: esim. your-store.myshopify.com. Sinun on oltava kaupan ylläpitäjä." },
      { title: "Yhdistä", desc: "Napsauta Yhdistä → kirjoita verkkotunnus → valtuuta Shopifyssa (yksi napsautus)." },
      { title: "Kokeile", desc: "Palaa tänne: näet tilan Yhdistetty. Pyydä agentilta: etsi tuote tai luo ostoskori." },
    ],
    needHelp: "Jos näet virheen, tarkista verkkotunnus ja se, että AgentCloud-sovellus on hyväksytty.",
  },
  github: {
    provider: "github",
    whatItDoes: "Yhdistä GitHub: agentti lukee repoja, PR:iä ja issueita.",
    time: "1 min",
    steps: [
      { title: "Valmistele", desc: "Tarvitset GitHub-tilin. Kirjaudu osoitteessa github.com ennen yhdistämistä." },
      { title: "Yhdistä", desc: "Napsauta Yhdistä → valtuuta AgentCloud GitHubissa → palaa tänne." },
      { title: "Kokeile", desc: "Yhdistetty. Pyydä: listaa reponi tai luo issue." },
    ],
  },
  clickup: {
    provider: "clickup",
    whatItDoes: "Yhdistä ClickUp: agentti luo tehtäviä ja järjestää projektisi.",
    time: "2 min",
    steps: [
      { title: "Valmistele", desc: "Tarvitset ClickUp-tilin: myös Free-paketti käy. Kirjaudu ensin osoitteessa clickup.com." },
      { title: "Yhdistä", desc: "Napsauta Yhdistä → valitse valtuutettava Workspace → palaa tänne." },
      { title: "Kokeile", desc: "Yhdistetty. Pyydä: luo testitehtävä tilaani." },
    ],
  },
  asana: {
    provider: "asana",
    whatItDoes: "Yhdistä Asana: agentti luo tehtäviä ja päivittää projekteja.",
    time: "2 min",
    steps: [
      { title: "Valmistele", desc: "Tarvitset Asana-tilin. Kirjaudu ensin osoitteessa app.asana.com." },
      { title: "Yhdistä", desc: "Napsauta Yhdistä → valtuuta AgentCloud Asanassa → palaa tänne." },
      { title: "Kokeile", desc: "Yhdistetty. Pyydä: luo testitehtävä projektiini." },
    ],
  },
  gmail: {
    provider: "gmail",
    whatItDoes: "Yhdistä sähköpostisi: agentti lukee, lajittelee ja luonnostelee vastauksia.",
    time: "1 min",
    steps: [
      { title: "Valmistele", desc: "Käytä Google-tiliäsi. Salasanaa ei tarvitse kopioida." },
      { title: "Yhdistä", desc: "Napsauta Yhdistä Google → salli Gmail ja Calendar (Googlen näkymä)." },
      { title: "Kokeile", desc: "Näet yhdistetyn sähköpostiosoitteen. Pyydä: lajittele tämän päivän sähköpostit." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googlecalendar: {
    provider: "googlecalendar",
    whatItDoes: "Yhdistä kalenterisi: agentti varaa tapaamisia ja tarkistaa saatavuuden.",
    time: "1 min",
    steps: [
      { title: "Valmistele", desc: "Sama Google-tili kuin Gmailissa. Yksi tili riittää." },
      { title: "Yhdistä", desc: "Napsauta Yhdistä Google → salli kalenterin käyttö." },
      { title: "Kokeile", desc: "Yhdistetty. Kokeile: lisää tapahtuma huomiselle klo 15." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  hubspot: {
    provider: "hubspot",
    whatItDoes: "Yhdistä CRM:si: agentti lukee ja luo yhteystietoja.",
    time: "2 min",
    steps: [
      { title: "Valmistele", desc: "Tarvitset HubSpot-tilin (ilmainen käy). Kirjaudu ensin sisään." },
      { title: "Yhdistä", desc: "Napsauta Yhdistä → valitse HubSpot-tili → valtuuta." },
      { title: "Kokeile", desc: "Yhdistetty. Pyydä Lead Capture -agentilta: luo testiyhteystieto." },
    ],
  },
  notion: {
    provider: "notion",
    whatItDoes: "Yhdistä Notion-sivusi: agentti lukee, luo ja päivittää dokumentteja.",
    time: "2 min",
    steps: [
      { title: "Valmistele", desc: "Avaa Notion ja pidä työtilasi valmiina." },
      { title: "Yhdistä", desc: "Napsauta Yhdistä → valitse jaettavat sivut → salli." },
      { title: "Kokeile", desc: "Yhdistetty. Pyydä: luo Notioniin muistiinpano, jossa on tämän päivän yhteenveto." },
    ],
    needHelp: "Jos et näe sivuja, jaa ne AgentCloud-integraation kanssa Notionissa.",
  },
  googlesheets: {
    provider: "googlesheets",
    whatItDoes: "Yhdistä Google Sheets: agentti lukee, kirjoittaa ja koostaa raportteja.",
    time: "1 min",
    steps: [
      { title: "Valmistele", desc: "Google-tili. Tiedostoja ei tarvitse ladata." },
      { title: "Yhdistä", desc: "Napsauta Yhdistä → salli Sheets (laskentataulukot) Googlessa." },
      { title: "Kokeile", desc: "Yhdistetty. Kokeile: lue myyntitaulukkoni viimeinen rivi." },
    ],
  },
  slack: {
    provider: "slack",
    whatItDoes: "Yhdistä Slack: agentti lähettää ilmoituksia tiimillesi.",
    time: "2 min",
    steps: [
      { title: "Valmistele", desc: "Sinun on oltava Slackin ylläpitäjä tai sinulla on oltava oikeus lisätä sovelluksia." },
      { title: "Yhdistä", desc: "Napsauta Yhdistä → valitse työtila → valtuuta botti." },
      { title: "Kokeile", desc: "Yhdistetty. Pyydä: kerro tiimille Slackissa uudesta liidistä." },
    ],
  },
  googledrive: {
    provider: "googledrive",
    whatItDoes: "Yhdistä Google Drive: agentti löytää tiedostosi ja lukee niiden sisällön.",
    time: "1 min",
    steps: [
      { title: "Valmistele", desc: "Google-tili. Tiedostoja ei tarvitse ladata." },
      { title: "Yhdistä", desc: "Napsauta Yhdistä → valtuuta Google Drive. Näet kaksi kohtaa: tiedostojen lukeminen ja tiedostojen luominen." },
      { title: "Kokeile", desc: "Yhdistetty. Pyydä: etsi budjettidokumenttini ja tee siitä yhteenveto." },
    ],
    needHelp: "Jos tiedosto ei näy, tarkista, ettei se ole roskakorissa ja että agentilla on lukuoikeus.",
  },
  airtable: {
    provider: "airtable",
    whatItDoes: "Yhdistä Airtable: agentti lukee tietokantojasi, taulukoitasi ja tietueitasi.",
    time: "2 min",
    steps: [
      { title: "Valmistele", desc: "Airtable-tili. Vähintään yksi tietokanta on jaettava integraation kanssa." },
      { title: "Yhdistä", desc: "Napsauta Yhdistä → valtuuta Airtablessa → valitse jaettavat tietokannat." },
      { title: "Kokeile", desc: "Yhdistetty. Kysy: montako taulukkoa CRM-tietokannassani on? Sitten: listaa tietueet, joiden tila on Avoin." },
    ],
    needHelp: "Jos tietokanta ei näy, muista, että se on jaettava integraation kanssa: avaa tietokanta → Share → lisää integraatio.",
  },
  trello: {
    provider: "trello",
    whatItDoes: "Yhdistä Trello: agentti lukee taulusi ja korttisi määräaikoineen.",
    time: "1 min",
    steps: [
      { title: "Valmistele", desc: "Trello-tili. Mitään ei tarvitse valmistella: pelkkä valtuutus riittää." },
      { title: "Yhdistä", desc: "Napsauta Yhdistä → valtuuta Trellossa → Salli (Allow). Yhteys on voimassa 30 päivää." },
      { title: "Kokeile", desc: "Yhdistetty. Kysy: mitä tauluja minulla on? Sitten: listaa kortit, joiden määräaika on tällä viikolla." },
    ],
    needHelp: "Trellon token vanhenee 30 päivän kuluttua eikä uusiudu itsestään: kun agentti kertoo yhteyden vanhentuneen, napsauta Yhdistä uudelleen.",
  },
  woocommerce: {
    provider: "woocommerce",
    whatItDoes: "Yhdistä WooCommerce: agentti lukee kauppasi tuotteita, tilauksia ja asiakkaita.",
    time: "3 min",
    steps: [
      {
        title: "Valmistele",
        desc: "Kaksi tarkistusta, muuten yhdistäminen ei käynnisty. 1) Asetukset → Osoiterakenne (Settings → Permalinks): valitse mikä tahansa muu kuin ”Plain”, muuten valtuutusosoitetta ei ole olemassa ja WooCommerce vastaa 404. 2) Hyväksy kaupan pääkäyttäjänä (Administrator) tai myymäläpäällikkönä (Shop Manager): alemmalla roolilla WooCommerce ilmoittaa, ettei sinulla ole oikeuksia, eikä näytä mitään.",
      },
      {
        title: "Yhdistä",
        desc: "Liitä alle VAIN kauppasi verkkotunnus (https://your-store.com, ilman /wp-admin-osaa) ja paina painiketta. Siirryt WooCommerceen, jossa näet tekstin ”AgentCloud would like to connect to your store” ja vain luku -oikeudet: tarkista, että sen alla näkyy verkkotunnus www.agentcloud.agency, ja paina Approve. Et kirjoita tänne mitään avainta: WooCommerce luo tunnukset ja lähettää ne meille hyväksynnän jälkeen.",
      },
      { title: "Kokeile", desc: "Yhdistetty. Kysy: mitkä tilaukset ovat käsittelyssä? Sitten: listaa loppuunmyydyt tuotteet. Jos kortissa lukee edelleen ”Hyväksyntä vastaanotettu”, lataa sivu uudelleen: tunnukset saapuvat erillisellä pyynnöllä." },
    ],
    needHelp: "Jos valtuutusnäkymä ei avaudu, tarkista osoiterakenne (Asetukset → Osoiterakenne (Settings → Permalinks), ei ”Plain”) ja hyväksyjän rooli (vaaditaan Administrator tai Shop Manager). Jos hyväksyntä onnistuu mutta kortti jää odottamaan, tunnukset eivät ole vielä saapuneet: lataa sivu uudelleen.",
  },
  mailchimp: {
    provider: "mailchimp",
    whatItDoes: "Yhdistä Mailchimp: agentti lukee yleisöjäsi, tilastojasi ja kampanjoitasi.",
    time: "2 min",
    steps: [
      {
        title: "Valmistele",
        desc: "Avaa Mailchimpissa Account → Extras → OAuth2 → rekisteröi integraatio. Kopioi API Key ja Client Secret.",
      },
      { title: "Yhdistä", desc: "Napsauta Yhdistä → valtuuta Mailchimpissa. Maksullista pakettia ei tarvita." },
      { title: "Kokeile", desc: "Yhdistetty. Kysy: montako ihmistä yleisössäni on? Sitten: miten viimeisin kampanja onnistui?" },
    ],
    needHelp: "Jos yleisö ei näy, OAuth2-integraatio tarvitsee Read-Write-oikeudet. Yhteystietoja lisätään vain nimenomaisella suostumuksella; kampanjoiden ajoitus ja lähetys vaativat aina hyväksynnän keskustelussa ja estetään, jos vaatimustenmukaisuuden tarkistus on punaisella.",
  },
  googledocs: {
    provider: "googledocs",
    whatItDoes: "Yhdistä Google Docs: agentti luo dokumentteja ja lisää niihin sisältöä ja taulukoita.",
    time: "1 min",
    steps: [
      { title: "Valmistele", desc: "Tarvitset Google-tilin. Tiedostoja ei tarvitse ladata." },
      { title: "Yhdistä", desc: "Napsauta Yhdistä → salli Docs (vain sovelluksen luomat ja sinun avaamasi tiedostot). Ei pääsyä koko Driveesi." },
      { title: "Kokeile", desc: "Yhdistetty. Pyydä: luo dokumentti, jossa on tämän päivän raportti. Voit myös tallentaa tiedoston keskustelusta valitsemalla ”Tallenna Google Docsiin”." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googleforms: {
    provider: "googleforms",
    whatItDoes: "Yhdistä Google Forms: agentti luo liidilomakkeita, lisää kysymyksiä ja lukee vastauksia.",
    time: "1 min",
    steps: [
      { title: "Valmistele", desc: "Tarvitset Google-tilin. Mieti lomakkeen otsikko ja kysymykset." },
      { title: "Yhdistä", desc: "Napsauta Yhdistä → salli Forms ja vastaukset (vastauksiin vain lukuoikeus)." },
      { title: "Kokeile", desc: "Yhdistetty. Pyydä: luo yhteydenottolomake, jossa on nimi, sähköposti ja viesti. Jokaisessa lomakkeessa on tietosuojailmoitus." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googleanalytics: {
    provider: "googleanalytics",
    whatItDoes: "Yhdistä Google Analytics: agentti lukee liikenteen, suosituimmat sivut ja konversiot (vain luku).",
    time: "2 min",
    steps: [
      { title: "Valmistele", desc: "Tarvitset Google-tilin, jolla on pääsy GA4-omaisuuteen. Tarkista osoitteessa analytics.google.com." },
      { title: "Yhdistä", desc: "Napsauta Yhdistä → salli Analytics-tietojen lukeminen (vain luku, ei muutoksia)." },
      { title: "Kokeile", desc: "Yhdistetty. Kysy: mitkä omaisuudet näet? Sitten: millaista liikenne oli viimeisten 28 päivän aikana?" },
    ],
    needHelp: "Jos et näe omaisuuksia, yhdistetyllä Google-tilillä on oltava pääsy omaisuuteen GA4:ssä (Järjestelmänvalvoja → Käyttöoikeuksien hallinta (Admin → Access management)). Vain koostetut tiedot näytetään.",
  },
  microsoftoutlook: {
    provider: "microsoftoutlook",
    whatItDoes: "Yhdistä Outlook: agentti lukee sähköpostia, luonnostelee vastauksia ja hallitsee Microsoft-kalenteriasi.",
    time: "2 min",
    steps: [
      { title: "Valmistele", desc: "Tarvitset Microsoft-tilin (myös ilmainen outlook.com-tili käy). Kirjaudu osoitteessa outlook.com ennen yhdistämistä." },
      { title: "Yhdistä", desc: "Napsauta Yhdistä → kirjaudu Microsoftilla → salli sähköposti ja kalenteri (vain nämä, ei tiedostoja). Voit yhdistää sen, vaikka käyttäisit jo Microsoft 365:tä dokumentteihin: ne ovat kaksi erillistä suostumusta." },
      { title: "Kokeile", desc: "Yhdistetty. Kysy: onko minulla lukemattomia sähköposteja? Sitten: luo tapahtuma huomiselle klo 15. Sähköpostin lähettäminen vaatii aina hyväksyntäsi keskustelussa." },
    ],
    needHelp: "Jos näet käyttöoikeusvirheen, yhdistä Microsoft Outlook tältä sivulta (tiedostoja varten yhdistetty Microsoft 365 ei riitä). Jos Microsoft pyytää järjestelmänvalvojan suostumusta, organisaatiosi edellyttää sitä: ota yhteyttä IT-ylläpitoon.",
  },
};

export default copy;
