import type { ClientPageContent, DocumentedClientSlug } from "../../appClients";

const copy: Record<DocumentedClientSlug, ClientPageContent> = {
  cli: {
    metaTitle: "AgentCloud CLI: tulossa pian",
    metaDescription:
      "AgentCloud CLI on tulossa: agentit skripteissä, cronissa ja CI/CD-putkissa, kirjautuminen selaimella ja jatkettavat istunnot. Katso, miten se tulee toimimaan.",
    badge: "Terminaali",
    titleA: "AI-agentit",
    titleB: "terminaalissasi",
    subtitle:
      "Yksi ohjelma kaikille agenteillesi: keskustele koko näytön TUI:ssa, suorita tehtäviä skripteistä ja jatka eilistä istuntoa.",
    available: false,
    statusLabel: "Tulossa pian",
    statusNote:
      "Sitä ei ole vielä julkaistu npm:ssä, mutta se on tulossa sinne. Tässä kerromme, miten se tulee toimimaan: ladattavaa ei vielä ole.",
    backLabel: "Sovellukset ja laajennukset",
    installTitle: "Näin se asennetaan",
    installNote:
      "npm:llä tai skriptillä: molemmat asentavat saman agentcloud-komennon, johon kuuluvat kirjautuminen selaimella ja jatkettavat istunnot.",
    installSteps: [
      { label: "Asenna npm:llä tai skriptillä" },
      { label: "Kirjaudu selaimella, salasanaa ei tarvitse kirjoittaa" },
      { label: "Avaa keskustelu ja valitse agentti" },
    ],
    featuresTitle: "Mitä sillä voi tehdä",
    features: [
      {
        title: "Vastaukset reaaliajassa",
        text: "Keskustelu etenee silmiesi edessä, mukana markdown ja diff jokaisesta tiedostosta, jota agentti muuttaa.",
      },
      {
        title: "Koko näytön TUI",
        text: "Keskustelu, jossa on sivupalkki, istuntohistoria ja komentovalikko: yhtä mukava kuin editori.",
      },
      {
        title: "Jatkettavat istunnot",
        text: "Valitsin --resume <id> jatkaa keskustelua täsmälleen siitä, mihin jäit.",
      },
      {
        title: "Tehty CI-käyttöön",
        text: "Interaktiivisen terminaalin ulkopuolella värit poistuvat itsestään, ja act_-alkuiset API-tokenit tunnistavat käyttäjän ilman selainta.",
      },
    ],
    ctaTitle: "Haluatko tietää, kun se julkaistaan?",
    ctaText: "Sillä välin voit käyttää samoja agentteja verkkosivustolla: sama tili, samat integraatiot.",
    ctaLabel: "Ota yhteyttä",
  },
  extension: {
    metaTitle: "AgentCloud-selainlaajennus: tulossa pian",
    metaDescription:
      "AgentCloud-selainlaajennus on tulossa Chrome Web Storeen: sivupaneeli, joka toimii aktiivisella välilehdellä samoilla agenteilla.",
    badge: "Selain",
    titleA: "Apuri",
    titleB: "jokaisella välilehdellä",
    subtitle:
      "Sivupaneeli, joka näkee katsomasi sivun ja käyttää samoja agentteja: se tiivistää, poimii tietoja ja vastaa sen perusteella, mitä sinulla on edessäsi.",
    available: false,
    statusLabel: "Tulossa pian",
    statusNote:
      "Sitä ei ole vielä julkaistu, mutta se on tulossa Chrome Web Storeen. Tässä kerromme, miten se tulee toimimaan: mitään pakettia ei tarvitse ladata käsin.",
    backLabel: "Sovellukset ja laajennukset",
    installTitle: "Näin se asennetaan",
    installNote:
      "Vain virallisesta kaupasta ja automaattisin päivityksin: mitään pakettia ei tarvitse ladata kehittäjätilassa.",
    installSteps: [
      { label: "Asenna Chrome Web Storesta" },
      { label: "Avaa sivupaneeli välilehdellä, jolla työskentelet" },
      { label: "Kirjaudu samalla tilillä, jota käytät verkkosivustolla" },
    ],
    featuresTitle: "Mitä sillä voi tehdä",
    features: [
      {
        title: "Lukee aktiivisen välilehden",
        text: "Se lähtee liikkeelle edessäsi olevasta tekstistä, taulukosta tai lomakkeesta ilman kopiointia ja liittämistä.",
      },
      {
        title: "Sivupaneeli",
        text: "Se pysyy sivun vieressä, joten lukemasi ei katoa näkyvistä.",
      },
      {
        title: "Sama istunto kuin verkkosivustolla",
        text: "Se käyttää tiliä, jolla olet kirjautunut: tokeneita ei tarvitse liittää.",
      },
      {
        title: "Chromium-selaimet",
        text: "Tehty Chromelle, Edgelle, Bravelle ja Operalle. Samat agentit ja integraatiot kuin alustalla.",
      },
    ],
    ctaTitle: "Haluatko tietää, kun se julkaistaan?",
    ctaText:
      "Sillä välin voit käyttää samoja agentteja verkkosivustolla tai CLI:ssä: samat tilit, samat integraatiot.",
    ctaLabel: "Ota yhteyttä",
  },
  desktop: {
    metaTitle: "AgentCloud-työpöytäsovellus: miksi ladata se",
    metaDescription:
      "AgentCloud-työpöytäsovelluksella agentti työskentelee myös tietokoneellasi: omat kansiosi ja päätteesi, agentin oma selain, paikalliset MCP-palvelimet ja salatut avaimet. Tulossa macOS:lle, Windowsille ja Linuxille.",
    badge: "Työpöytä",
    titleA: "AI-tiimisi",
    titleB: "tietokoneesi sisällä",
    subtitle:
      "Verkkosivustolla agentti työskentelee pilvessä lataamiesi tiedostojen kanssa. Työpöytäsovelluksella se työskentelee myös tietokoneellasi: avaa kansioita, käyttää päätettä ja selaa verkkoa puolestasi, aina luvallasi.",
    available: false,
    statusLabel: "Tulossa pian",
    statusNote:
      "Latauslinkki ilmestyy tähän heti, kun sovellus julkaistaan. Sillä välin voit jo käyttää kaikkea muuta verkkosivustolla samalla tilillä.",
    backLabel: "Sovellukset ja laajennukset",
    release: {
      statusLabel: "Saatavilla",
      statusNote: "Versio {version}.",
      signedNote: "macOS:lle ja Windowsille sovellus on allekirjoitettu, joten järjestelmäsi tunnistaa sen turvalliseksi.",
      downloadTitle: "Lataa sovellus",
      downloadNote: "Valitse järjestelmällesi sopiva tiedosto, asenna se ja kirjaudu AgentCloud-tililläsi.",
      labels: {
        "mac-arm64": "macOS (Apple Silicon, M1 ja uudemmat)",
        "mac-x64": "macOS (Intel)",
        "mac-universal": "macOS",
        "win-x64": "Windows 10 ja 11",
        "linux-AppImage": "Linux (.AppImage)",
        "linux-deb": "Linux (.deb, Ubuntu ja Debian)",
      },
      unsignedWinTitle: "Jos näet ilmoituksen ”Windows suojasi tietokoneesi”",
      unsignedWinText:
        "Sovellusta ei ole vielä allekirjoitettu varmenteella, joten Windows varoittaa siitä ensimmäisellä kerralla. Valitse ”Lisätietoja” (More info) ja sitten ”Suorita joka tapauksessa” (Run anyway): näin käy vain kerran.",
      allFiles: "Kaikki versiot GitHubissa",
      ctaLabel: "Luo tili",
    },
    comparison: {
      title: "Verkkosivusto vai työpöytäsovellus: mikä muuttuu",
      subtitle: "Sama tili, samat agentit ja sama historia. Erona on se, missä agentti voi työskennellä.",
      webLabel: "Verkkosivustolla",
      clientLabel: "Työpöytäsovelluksessa",
      rows: [
        {
          topic: "Tiedostot ja tietokone",
          web: "Lataat tiedostot keskusteluun käsin. Maksullisessa paketissa komennot suoritetaan pilvessä olevalla Linux-koneella.",
          client:
            "Linkität tietokoneesi kansion: agentti lukee, hakee ja muokkaa tiedostoja, ja jokainen muutos odottaa hyväksyntääsi. Käytössä on tietokoneesi oma pääte.",
        },
        {
          topic: "Miten agentti työskentelee",
          web: "Keskustelut, luodut tiedostot ja verkkosivustot, projektit ja ajoitetut automaatiot.",
          client:
            "Se työskentelee myös tietokoneellasi kolmella itsenäisyyden tasolla: se kysyy kaikesta, muokkaa tiedostoja itse tai tekee kaiken automaattisesti. Git-kansioissa se käyttää erillistä kopiota, jonka otat käyttöön tai hylkäät.",
        },
        {
          topic: "Yhdistetyt työkalut",
          web: "Verkossa toimivat liittimet, kuten Gmail, Shopify ja Notion, sekä taidot ja laajennukset.",
          client:
            "Lisäksi tietokoneellasi toimivat MCP-palvelimet ja omat API-avaimesi, jotka on salattu järjestelmän avainnipussa ja joita ei koskaan näytetä tekoälylle.",
        },
        {
          topic: "Verkon selaaminen",
          web: "Agentti hakee ja lukee sivuja palvelimelta, mutta ei avaa verkkosivustoja puolestasi.",
          client:
            "Sisäänrakennettu selain, joka on erillään omastasi: agentti avaa sivustoja ja täyttää lomakkeita ja pyytää luvan uusiin sivustoihin, pankkeihin ja tärkeisiin toimintoihin.",
        },
        {
          topic: "Milloin verkkosivusto on parempi",
          web: "Ei asennettavaa, toimii millä tahansa tietokoneella, ja keskusteluja voi jakaa linkillä. Ajoitetut automaatiot toimivat pilvessä, vaikka tietokoneesi olisi sammutettu.",
          client: "Agentilla on oma ikkunansa, ja pysyt kirjautuneena. Työ tietokoneellasi pysähtyy, kun suljet sovelluksen.",
        },
      ],
      note: "Sinun ei tarvitse valita: verkkosivusto ja sovellus toimivat yhdessä samalla tilillä.",
    },
    installTitle: "Näin se asennetaan",
    installNote: "Virallisella latauksella tältä sivulta.",
    installSteps: [
      { label: "Lataa järjestelmääsi vastaava paketti", code: "macOS — .dmg" },
      { label: "Windows", code: "Windows — .exe" },
      { label: "Linux", code: "Linux — .AppImage, .deb" },
      { label: "Kirjaudu samalla tilillä, niin löydät agenttisi" },
    ],
    featuresTitle: "Mitä sovellus tekee",
    features: [
      {
        title: "Tietokoneesi kansiot",
        text: "Agentti käsittelee tiedostojasi ilman, että lataat niitä palveluun. Arkaluonteiset tiedostot, kuten .env ja yksityiset avaimet, pysyvät sen ulottumattomissa.",
      },
      {
        title: "Tietokoneesi pääte",
        text: "Jopa 8 oikeaa päätettä, joita sinä ja agentti käytätte yhdessä.",
      },
      {
        title: "Selkeät käyttöoikeudet",
        text: "Hyväksy jokainen tärkeä toiminto tai päätä itse, mitä agentti saa tehdä omin päin ja mitä ei koskaan.",
      },
      {
        title: "Sama alusta",
        text: "Samat agentit, samat integraatiot ja sama historia kuin verkkosivustolla.",
      },
    ],
    ctaTitle: "Haluatko olla ensimmäisten joukossa?",
    ctaText: "Sillä välin voit työskennellä samojen agenttien kanssa verkkosivustolla samalla tilillä.",
    ctaLabel: "Ota yhteyttä",
  },
};

export default copy;
