import type { SolutionCopy, SolutionSlug } from "../../solutions";

const copy: Record<SolutionSlug, SolutionCopy> = {
  ecommerce: {
    navTitle: "Shopify ja verkkokauppa",
    navText: "Etsi tuotteita, luo ostoskorilinkkejä ja tarkista tilausten tila.",
    metaTitle: "Shopify ja verkkokauppa: AI-agentit kaupallesi | AgentCloud",
    metaDescription:
      "Tuotehaku, ostoskorilinkit, tilausten tila, hylätyt ostoskorit ja varasto hoituvat itsestään. Shopifyhin yhdistetyt agentit ovat valmiina minuuteissa.",
    badge: "Ratkaisu · Verkkokauppa",
    title: "Verkkokauppasi",
    titleAccent: "ei pysähdy koskaan",
    subtitle:
      "Shopifyhin yhdistetyt AI-agentit etsivät tuotteita, luovat ostoskorilinkkejä, seuraavat tilauksia ja palauttavat hylättyjä ostoskoreja, kun sinä keskityt myymiseen.",
    challengeTitle: "Kauppiaan tavallinen päivä",
    challengeText:
      "Suurin osa ajasta ei kulu kaupan kasvattamiseen vaan samoihin kysymyksiin vastaamiseen ja samojen lukujen tarkistamiseen käsin:",
    challengePoints: [
      "”Onko tätä koossa 42?” ja muut samat kysymykset kellon ympäri",
      "Tilausten, toimitusten ja palautusten tilan tarkistaminen käsin",
      "Hylätyt ostoskorit, jotka katoavat ilman minkäänlaista seurantaa",
    ],
    stepsTitle: "Näin se toimii, vaihe vaiheelta",
    steps: [
      {
        title: "Yhdistä Shopify",
        text: "Valtuuta kauppasi Shopifyn virallisella kirjautumisella muutamalla napsautuksella: ei koodia, ei kopioitavia avaimia.",
      },
      {
        title: "Valitse agentit",
        text: "shopify-agent hoitaa myynnin ja tilaukset, inventory-logistics varaston ja toimitukset, ja cart-recovery-agent palauttaa kesken jääneet ostoskorit.",
      },
      {
        title: "Pyydä kuin työkaverilta",
        text: "”Etsi sininen malli, kerro varastotilanne ja tee ostoskorilinkki koolle 42”: ei erikoiskomentoja, vain tavallista kieltä.",
      },
      {
        title: "Agentit toimivat ja raportoivat",
        text: "Jokainen toiminto kirjautuu historiaan kulutettujen tokenien kera: tiedät aina, mitä tapahtui, milloin ja mitä se maksoi.",
      },
    ],
    featuresTitle: "Kaikki, mitä se tekee kaupallesi",
    features: [
      {
        title: "Tuotehaku",
        text: "Löydä tuotteet nimen, koon, värin tai saatavuuden perusteella ja vastaa valikoiman todellisilla tiedoilla.",
      },
      {
        title: "Ostoskorilinkit",
        text: "Luo suoria ostoskorilinkkejä oikeilla vaihtoehdoilla, valmiina liitettäväksi chattiin, sähköpostiin tai someen.",
      },
      {
        title: "Tilauksen tila",
        text: "Tarkista reaaliajassa, onko tilaus lähetetty, toimitettu vai hyvitetty, avaamatta kaupan hallintaa.",
      },
      {
        title: "Hylätyt ostoskorit",
        text: "Huomaa kesken jääneet ostoskorit ja laadi oikea palautusviesti tuotteen mukaan.",
      },
      {
        title: "Varasto ja täydennykset",
        text: "Nostaa esiin vähäisen varaston, vertaa myyntiä saldoihin ja varoittaa ennen kuin tuote loppuu.",
      },
      {
        title: "Arvostelut ja palaute",
        text: "Kerää asiakkaiden arvostelut ja tiivistää ongelmakohdat, jotka kannattaa korjata.",
      },
    ],
    integrationsTitle: "Yhdistyy työkaluihisi",
    integrationsText:
      "Shopify on kaiken ydin, mutta tieto kulkee sinne, missä jo työskentelet: laskentataulukoihin, sähköpostiin, tiimin kanaviin ja maksuihin.",
    integrations: [
      "Shopify",
      "Google Sheets",
      "Gmail",
      "Slack",
      "Stripe",
      "HubSpot",
    ],
    agentsTitle: "Tämän ratkaisun agentit",
    agentsText:
      "Kokoa ne haluamallasi tavalla: aloita yhdellä ja lisää muita, kun tarvitset niitä.",
    faqTitle: "Usein kysytyt kysymykset",
    faq: [
      {
        q: "Pitääkö minun osata koodata?",
        a: "Ei. Shopify yhdistetään virallisella OAuth-kirjautumisella: napsauta, valtuuta, valmis. Kaikki muu hoituu kirjoittamalla omalla kielelläsi.",
      },
      {
        q: "Pitääkö kauppaani tai teemaani muuttaa?",
        a: "Ei, kauppa pysyy täsmälleen ennallaan. Agentit lukevat ja käsittelevät samoja tietoja kuin kaupan hallinta, eivätkä ne asenna teemoja tai kaupan julkisen puolen laajennuksia.",
      },
      {
        q: "Voivatko agentit poistaa tilauksia tai tuotteita?",
        a: "Arkaluonteiset toimenpiteet vaativat vahvistuksen ja kirjautuvat historiaan. Sinä päätät, mitkä toiminnot sujuvat vapaasti ja mitkä tarvitsevat hyväksynnän.",
      },
      {
        q: "Voinko kokeilla sitoutumatta?",
        a: "Kyllä: rekisteröidy, yhdistä kauppa ja ala käyttää agentteja. Jos ratkaisu ei sovi sinulle, voit lopettaa. Mikään ei sido sinua voimassa olevaa tilausta pidempään.",
      },
    ],
    ctaTitle: "Anna kaupan tehdä työt puolestasi",
    ctaText:
      "Yhdistä Shopify ja anna ensimmäinen komentosi alle kahdessa minuutissa. Tilauksesi hoitavat loput.",
    ctaPrimary: "Aloita ilmaiseksi",
    ctaSecondary: "Keskustele kanssamme",
  },
  "lead-capture": {
    navTitle: "Liidien keruu",
    navText: "Kerää yhteystiedot lomakkeilta ja sivustoltasi automaattisesti.",
    metaTitle: "Liidien keruu: yhteystiedot suoraan lomakkeiltasi | AgentCloud",
    metaDescription:
      "Lomakkeista, chatista ja somesta syntyy kvalifioituja, järjestettyjä kontakteja: automaattinen keruu, tietojen täydennys ja ilmoitukset myynnille.",
    badge: "Ratkaisu · Markkinointi",
    title: "Jokainen kontakti löytää",
    titleAccent: "oman polkunsa",
    subtitle:
      "Sivuston lomakkeet, chat, sähköposti ja someviestit kerätään automaattisesti, täydennetään ja ohjataan oikealle myyjälle. Taulukoiden kopiointi ja liittäminen on historiaa.",
    challengeTitle: "Mihin liidit katoavat",
    challengeText:
      "Liidi saapuu ja häviää sitten: väärään sähköpostilaatikkoon, jaettuun taulukkoon, jota kukaan ei päivitä, tai Instagram-viestiin, joka luettiin ja unohdettiin.",
    challengePoints: [
      "Lomakkeet, jotka päätyvät eri sähköposteihin ja saavat vastauksen liian myöhään",
      "Yhteystiedot, jotka kopioidaan käsin taulukoihin, joita kukaan ei oikeasti ylläpidä",
      "Ei käsitystä siitä, mistä kanavista tulevat ne liidit, joista tulee asiakkaita",
    ],
    stepsTitle: "Näin se toimii, vaihe vaiheelta",
    steps: [
      {
        title: "Yhdistä lähteet",
        text: "Sivuston lomakkeet, chat, WhatsApp, sähköposti ja Google Forms: jokaista kanavaa, josta kontakteja tulee, aletaan seurata.",
      },
      {
        title: "Määritä, mikä on liidi",
        text: "Kerro, mitkä kontaktit ovat tärkeitä (ja mitkä eivät) ja millä perusteilla: suuntaa antava budjetti, kiinnostus tuotteeseen, sijainti.",
      },
      {
        title: "Agentit keräävät ja täydentävät",
        text: "Jokainen kontakti yhtenäistetään, kaksoiskappaleet tarkistetaan ja tietoja täydennetään julkisesti saatavilla olevilla taustatiedoilla.",
      },
      {
        title: "Tiimi saa ilmoituksen",
        text: "Oikea myyjä saa ilmoituksen kaikkine taustoineen: mistä kontakti tuli, mitä hän kysyi ja mihin kannattaa vastata ensin.",
      },
    ],
    featuresTitle: "Kaikki, mitä se tekee puolestasi",
    features: [
      {
        title: "Keskitetty keruu",
        text: "Kaikki kanavat samassa putkessa: yksikään liidi ei enää katoa siksi, että se jäi jonkun toisen sähköpostiin.",
      },
      {
        title: "Kaksoiskappaleet pois automaattisesti",
        text: "Kaksi lomaketta täyttäneestä henkilöstä tulee yksi kortti, jossa on koko yhteydenpidon historia.",
      },
      {
        title: "Tietojen täydennys",
        text: "Nimi, rooli, yritys ja julkiset taustatiedot lisätään valmiiksi, joten myyjä ei koskaan aloita nollasta.",
      },
      {
        title: "Ilmoitukset tiimille",
        text: "Slack-viesti tai sähköposti heti, kun lämmin kontakti saapuu, ja mukana kaikki, mitä nopeaan vastaukseen tarvitaan.",
      },
      {
        title: "Segmentointi",
        text: "Kontaktit jaetaan kiinnostuksen ja ostovaiheen mukaan, joten markkinointi puhuttelee jokaista ryhmää oikealla viestillä.",
      },
      {
        title: "Lähderaportointi",
        text: "Näe, mitkä kanavat todella tuovat hyödyllisiä kontakteja ja mihin ei kannata enää panostaa.",
      },
    ],
    integrationsTitle: "Yhdistyy työkaluihisi",
    integrationsText:
      "Kontaktit tulevat lomakkeiltasi ja siirtyvät CRM:ään, laskentataulukoihin ja kanaviin, joita tiimisi käyttää joka päivä.",
    integrations: [
      "Google Forms",
      "Google Sheets",
      "HubSpot",
      "Gmail",
      "Slack",
      "WhatsApp",
    ],
    agentsTitle: "Tämän ratkaisun agentit",
    agentsText:
      "lead-capture kerää, crm-agent järjestää ja ilmoittaa: yhdessä ne kattavat koko matkan.",
    faqTitle: "Usein kysytyt kysymykset",
    faq: [
      {
        q: "Pitääkö lomakkeitani muuttaa?",
        a: "Ei. Nykyiset lomakkeesi toimivat täsmälleen kuten ennenkin: agentit lukevat tiedot sieltä, minne ne nyt tulevat, ja järjestävät ne siitä eteenpäin.",
      },
      {
        q: "Toimiiko se verkkosivustollani?",
        a: "Kyllä, kunhan kontaktit tulevat kanavasta, jonka voi yhdistää: sähköpostilomake, kolmannen osapuolen lomake, chat, WhatsApp tai some. Etkö ole varma? Käydään asia läpi yhdessä puhelussa.",
      },
      {
        q: "Käsitelläänkö tietoja GDPR:n mukaisesti?",
        a: "Tiedot pysyvät sinun ominaisuutenasi ja tallessa omalla tililläsi, ja niiden käyttötarkoitukset on ilmoitettu. Käsittely noudattaa yrityksellesi määrittämiäsi asetuksia.",
      },
      {
        q: "Kauanko käyttöönotto kestää?",
        a: "Ensimmäisen lähteen yhdistäminen vie muutaman minuutin. Sen jälkeen hiot sääntöjä sitä mukaa, kun oikeita kontakteja tulee.",
      },
    ],
    ctaTitle: "Lopeta kontaktien perässä juokseminen",
    ctaText:
      "Yhdistä ensimmäinen lähteesi ja katso, kun liidit saapuvat järjestyksessä ja taustatiedot ovat valmiina sille, joka vastaa.",
    ctaPrimary: "Aloita ilmaiseksi",
    ctaSecondary: "Keskustele kanssamme",
  },
  "product-support": {
    navTitle: "Tuote- ja tilaustuki",
    navText: "Vastaa tuotteita ja tilauksia koskeviin kysymyksiin 24/7.",
    metaTitle: "Tuote- ja tilaustuki 24/7 | AgentCloud",
    metaDescription:
      "Tuotteita, toimituksia, palautuksia ja tilauksia koskevat kysymykset saavat vastauksen automaattisesti, aina kauppasi todellisilla tiedoilla ja ihmisen avulla silloin, kun sillä on väliä.",
    badge: "Ratkaisu · Asiakaspalvelu",
    title: "Asiakaspalvelua",
    titleAccent: "kellon ympäri",
    subtitle:
      "Agentit vastaavat tuotteita, toimituksia ja tilauksia koskeviin toistuviin kysymyksiin kauppasi todellisilla tiedoilla ja siirtävät keskustelun ihmiselle, kun tilanne sitä vaatii.",
    challengeTitle: "Mitä toistuvat kysymykset maksavat",
    challengeText:
      "Sama kysymys tulee kymmenen kertaa päivässä, mihin aikaan tahansa, ja oikea vastaus on aina sama. Sen kirjoittaminen käsin vie silti aikaa kaikelta muulta.",
    challengePoints: [
      "”Missä tilaukseni on?” kymmeniä kertoja viikossa",
      "Kokoja, yhteensopivuutta ja materiaaleja koskevat kysymykset, joihin vastataan ensin väärin",
      "Toimistoajan ulkopuolella tulleet viestit, jotka odottavat seuraavaan aamuun",
    ],
    stepsTitle: "Näin se toimii, vaihe vaiheelta",
    steps: [
      {
        title: "Yhdistä kanavat",
        text: "Sivuston chat, sähköposti ja WhatsApp yhdistyvät yhdeksi jonoksi: kysymys tulee sisään sieltä, missä asiakas sen kirjoittaa.",
      },
      {
        title: "Anna agenteille aineistosi",
        text: "Tuotevalikoima, ohjesivut sekä toimitus- ja palautusehdot: vastaukset tulevat niistä, eivät yleisistä arvauksista.",
      },
      {
        title: "Vastaukset todellisista tiedoista",
        text: "”Tilaus 1042 lähti eilen ja saapuu torstaina”: agentit hakevat tiedon Shopifysta eivätkä arvaile.",
      },
      {
        title: "Ihminen astuu mukaan tarvittaessa",
        text: "Valitukset, poikkeukset ja arkaluonteiset pyynnöt siirtyvät ihmiselle taustatietoineen: mitään ei katoa.",
      },
    ],
    featuresTitle: "Kaikki, mitä se tekee puolestasi",
    features: [
      {
        title: "Tuotevastaukset",
        text: "Saatavuus, koot, materiaalit ja yhteensopivuus suoraan valikoiman tiedoista, aina ajan tasalla.",
      },
      {
        title: "Tilausten seuranta",
        text: "Tila, lähetys ja toimitus haetaan suoraan kaupasta ilman käsin kopiointia.",
      },
      {
        title: "Palautukset ja hyvitykset",
        text: "Opastaa asiakkaan vaihe vaiheelta sääntöjesi mukaan ja valmistelee tarvittavat asiakirjat.",
      },
      {
        title: "Aina tavoitettavissa",
        text: "Yöt, viikonloput ja ruuhkahuiput: jono ei kasva, kun tiimi on vapaalla.",
      },
      {
        title: "Siirto ihmiselle",
        text: "Kun asia on tärkeä, keskustelu siirtyy ihmiselle koko historioineen.",
      },
      {
        title: "Aiheyhteenvedot",
        text: "Näe, mitkä kysymykset toistuvat eniten: parempaa lähtökohtaa tuotesivujen ja UKK:n kehittämiseen ei ole.",
      },
    ],
    integrationsTitle: "Yhdistyy työkaluihisi",
    integrationsText:
      "Vastaukset syntyvät kauppasi tiedoista ja päätyvät sinne, missä asiakkaasi jo kirjoittavat. Tiimi pysyy ajan tasalla sisäisissä kanavissa.",
    integrations: ["Shopify", "Gmail", "WhatsApp", "Slack", "Google Sheets", "Notion"],
    agentsTitle: "Tämän ratkaisun agentit",
    agentsText:
      "support-agent hoitaa kysymykset ja order-shipping-manager tilaukset: yhdessä ne purkavat suurimman osan jonosta.",
    faqTitle: "Usein kysytyt kysymykset",
    faq: [
      {
        q: "Keksiikö se vastauksia omasta päästään?",
        a: "Ei: tilauksia ja saatavuutta koskevat vastaukset haetaan kaupastasi. Jos tietoa ei löydy, agentti sanoo sen suoraan eikä improvisoi.",
      },
      {
        q: "Osaako se hoitaa valitukset ja hankalat tilanteet?",
        a: "Se hoitaa ne asettamaasi rajaan asti ja siirtää ne sitten ihmiselle koko historioineen: asiakkaan ei tarvitse koskaan toistaa asiaansa.",
      },
      {
        q: "Kuinka monella kielellä se vastaa?",
        a: "Asiakkaan kielellä: agentti tunnistaa kielen ja vastaa samalla. Siitä on hyötyä, jos myyt kotimarkkinoidesi ulkopuolelle.",
      },
      {
        q: "Mitä kaikkiin näihin kysymyksiin vastaaminen maksaa?",
        a: "Se riippuu paketista: jokainen suoritus kuluttaa tilauksesi tokeneita, ja turvaraja estää ikävät yllätykset.",
      },
    ],
    ctaTitle: "Jono purkautuu itsestään",
    ctaText:
      "Ota automaattinen asiakaspalvelu käyttöön ja jätä tiimille vain ne keskustelut, joissa tarvitaan ihmistä.",
    ctaPrimary: "Aloita ilmaiseksi",
    ctaSecondary: "Keskustele kanssamme",
  },
  "lead-qualification": {
    navTitle: "Liidien kvalifiointi",
    navText: "Täydennä kontaktien tiedot ja ilmoita myynnille oikeine taustoineen.",
    metaTitle: "Liidien kvalifiointi: kontaktit valmiina myynnille | AgentCloud",
    metaDescription:
      "Kontaktit saapuvat tärkeysjärjestyksessä taustatietoineen ja seuraavine askelineen: myynti keskittyy vain liideihin, jotka ovat valmiita keskustelemaan.",
    badge: "Ratkaisu · Myynti",
    title: "Enemmän valmiita liidejä,",
    titleAccent: "vähemmän hukattua aikaa",
    subtitle:
      "Agentit järjestävät kontaktit ostotodennäköisyyden mukaan, täydentävät kortin taustatiedoilla ja hälyttävät myyjän oikealla hetkellä, jotta yksikään liidi ei jää roikkumaan.",
    challengeTitle: "Missä myyntityö takkuaa",
    challengeText:
      "Harvoin ongelma on kontaktien puute. Ongelma on, ettei tiedetä, kehen tarttua ensin ja miksi. Siksi kaikki saavat saman kohtelun tai myöhästyneen vastauksen.",
    challengePoints: [
      "Jokaista liidiä kohdellaan samalla tavalla laadusta riippumatta",
      "Tyhjät kontaktikortit: myyjä ei tiedä, mistä henkilö tuli",
      "Lämmin kontakti, joka huomataan vasta päiviä myöhemmin",
    ],
    stepsTitle: "Näin se toimii, vaihe vaiheelta",
    steps: [
      {
        title: "Kontakti saapuu",
        text: "Lomakkeelta, chatista, sähköpostista tai suosittelun kautta: se siirtyy putkeen kaikkine lähdekanavansa tietoineen.",
      },
      {
        title: "Täydennys ja tarkistukset",
        text: "Agentti täydentää kortin julkisilla taustatiedoilla, poistaa kaksoiskappaleet ja liittää kontaktin avoimiin keskusteluihin.",
      },
      {
        title: "Pisteytys ja prioriteetti",
        text: "Jokainen liidi saa prioriteetin määrittämiesi sääntöjen mukaan: mihin tartutaan tänään ja mikä voi odottaa.",
      },
      {
        title: "Ilmoitus taustoineen",
        text: "Myyjä saa kontaktin, yhteenvedon, historian ja ehdotuksen seuraavaksi askeleeksi: keskustelun voi aloittaa perillä asioista.",
      },
    ],
    featuresTitle: "Kaikki, mitä se tekee puolestasi",
    features: [
      {
        title: "Kortin täydennys",
        text: "Rooli, yritys ja taustatiedot ovat kortilla ennen kuin myyjä aloittaa keskustelun.",
      },
      {
        title: "Liidien pisteytys",
        text: "Selkeät säännöt määräävät prioriteetin, ja voit muokata niitä aina, kun ihanneasiakkaasi profiili muuttuu.",
      },
      {
        title: "Keskustelujen yhteenvedot",
        text: "Mitä kysyttiin, mitä puhuttiin ja mitä puuttuu: yksi kappale, jonka lukee kymmenessä sekunnissa.",
      },
      {
        title: "Seuraava askel",
        text: "Jokaisella kontaktilla on ehdotus seuraavaksi askeleeksi, joten yksikään liidi ei pysähdy ilman syytä.",
      },
      {
        title: "Ilmoitukset ajallaan",
        text: "Slack-viesti tai sähköposti oikealle myyjälle taustatietoineen: ei enää ”lähetän sen kontaktin sulle myöhemmin”.",
      },
      {
        title: "Historia ja jäljitettävyys",
        text: "Jokainen vaihe kirjataan: tiedät, miksi liidin prioriteetti nousi tai laski.",
      },
    ],
    integrationsTitle: "Yhdistyy työkaluihisi",
    integrationsText:
      "Kontaktit tulevat hankintakanavistasi, ja prioriteetit siirtyvät CRM:ään ja myyntitiimisi kanaviin.",
    integrations: ["HubSpot", "Google Sheets", "Gmail", "Slack", "Notion", "WhatsApp"],
    agentsTitle: "Tämän ratkaisun agentit",
    agentsText:
      "crm-agent hoitaa kortit ja ilmoitukset, lead-capture keruun: parivaljakko, joka tuo kontaktit maaliin.",
    faqTitle: "Usein kysytyt kysymykset",
    faq: [
      {
        q: "Miten päätätte, mitkä liidit ovat parempia?",
        a: "Säännöillä, jotka sinä määrität (toimiala, koko, osoitettu kiinnostus, lähde) ja joita voit päivittää milloin tahansa: ei mitään mustaa laatikkoa.",
      },
      {
        q: "Yhdistyykö se CRM:ään, jota jo käytän?",
        a: "Kyllä, HubSpot-integraatio on valmis, ja tiedot ovat käytettävissä myös laskentataulukoissa ja tietokannoissa. Käytätkö jotain muuta? Selvitetään yhteys yhdessä.",
      },
      {
        q: "Voiko kontakti jäädä myyjältä huomaamatta?",
        a: "Ei: jokainen kontakti pysyy putkessa prioriteetteineen. Ilmoitukset vain nostavat kuumimmat ensin esiin.",
      },
      {
        q: "Tarvitseeko agentti opetteluaikaa?",
        a: "Ei, mutta prioriteetit kannattaa käydä yhdessä läpi ensimmäisinä päivinä: muutamalla säädöllä säännöt vastaavat todella markkinaasi.",
      },
    ],
    ctaTitle: "Lähetä myynnille vain valmiit liidit",
    ctaText:
      "Ota kvalifiointi käyttöön ja anna agenttien päättää joka aamu, mistä aloitetaan.",
    ctaPrimary: "Aloita ilmaiseksi",
    ctaSecondary: "Keskustele kanssamme",
  },
};

export default copy;
