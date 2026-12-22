import type { FeatureDetailContent, FeatureSlug } from "../../featureDetails";

const copy: Record<FeatureSlug, FeatureDetailContent> = {
  agents: {
    metaTitle: "Käyttövalmiit AI-agentit",
    metaDescription:
      "Valmiiksi määritetyt AI-agentit verkkokauppaan, liidien hankintaan, asiakaspalveluun ja markkinointiin: selkeät hinnat, integraatiot mukana ja 14 päivän ilmainen kokeilu.",
    badge: "Agentit",
    titleA: "AI-agentit",
    titleB: "valmiina töihin",
    subtitle:
      "Ei yleismalleja, jotka sinun pitäisi ensin kouluttaa, vaan tiettyyn työhön valmiiksi määritettyjä agentteja: integraatiot, selkeät hinnat ja ohjattu käyttöönotto.",
    intro:
      "Valikoimasta löydät erikoistuneet agentit verkkokauppaan, liidien keruuseen, asiakaspalveluun, markkinointiin ja dataan. Jokaisen agentin sivulla kerrotaan, mitä se osaa, mitä työkaluja se käyttää ja mitä se maksaa kuukaudessa. Valitse agentti, aktivoi se ja aloita: mitään infrastruktuuria ei tarvitse pystyttää.",
    homeLink: "Takaisin etusivulle",
    benefitsTitle: "Miksi näin",
    benefits: [
      {
        title: "Läpinäkyvät hinnat",
        text: "Jokaisella sivulla näet kuukausihinnan, luokan ja aidot käyttöesimerkit ennen kuin aktivoit mitään.",
      },
      {
        title: "Ohjattu käyttöönotto",
        text: "Valitse agentti, yhdistä työkalusi ja seuraa ohjattua käyttöönottoa. Koodia ei tarvita.",
      },
      {
        title: "14 päivän ilmainen kokeilu",
        text: "14 päivää, kaikki ominaisuudet ja 1 000 krediittiä ilman luottokorttia.",
      },
      {
        title: "Vain se, mitä tarvitset",
        text: "Tilaukset ovat agenttikohtaisia: aktivoi ne, joita käytät, ja peruuta milloin haluat.",
      },
    ],
    stepsTitle: "Näin pääset alkuun",
    steps: [
      {
        title: "Valitse agentti",
        text: "Selaa valikoimaa ja avaa agentin sivu: mitä se tekee, mitä integraatioita se käyttää ja mitä se maksaa.",
      },
      {
        title: "Yhdistä työkalusi",
        text: "Gmail, Calendar, Shopify ja muut yhdistyvät turvallisella kirjautumisella, eikä avaimia tarvitse kopioida.",
      },
      {
        title: "Delegoi työ",
        text: "Kerro keskustelussa, mitä tarvitset. Agentti hoitaa asian ja näyttää, mitä se teki ja mikä vaatii hyväksyntäsi.",
      },
    ],
    highlightsTitle: "Lyhyesti",
    relatedTitle: "Muut ominaisuudet",
    ctaTitle: "Löydä oikea agentti",
    ctaText:
      "Valikoima on julkinen: voit tutustua jokaisen agentin sivuun, hintoihin ja integraatioihin ennen aktivointia.",
    ctaLabel: "Selaa agentteja",
    ctaHref: "/agents",
  },
  integrations: {
    metaTitle: "Integraatiot 2 napsautuksella",
    metaDescription:
      "Yhdistä Shopify, Gmail, Calendar, Slack ja HubSpot AgentCloud-agentteihisi: OAuth-valtuutus, salatut tokenit eikä yhtään liitettävää avainta.",
    badge: "Integraatiot",
    titleA: "Työkalusi",
    titleB: "yhdistetty 2 napsautuksella",
    subtitle:
      "Shopify, Gmail, Calendar, Slack, HubSpot ja monta muuta: agentti työskentelee omissa työkaluissasi suojatulla yhteydellä, eikä avaimia tarvitse liittää.",
    intro:
      "Pelkkään keskusteluun lukitusta agentista ei ole paljon iloa. Integraatiot antavat sille kädet: se lukee tilauksia, varaa aikoja, lähettää sähköposteja ja päivittää yhteystietoja. Yhdistäminen on tavallinen valtuutus: annat luvan kerran ja perut sen milloin haluat.",
    homeLink: "Takaisin etusivulle",
    benefitsTitle: "Näin ne toimivat",
    benefits: [
      {
        title: "Yhdistetty 2 napsautuksella",
        text: "Ei kopioitavia API-avaimia: annat luvan palveluntarjoajan sivulla ja jatkat töitä.",
      },
      {
        title: "Suojatut tunnukset",
        text: "Tokenit pysyvät salattuina, ja agentti näkee vain sen, mitä pyydetty toiminto edellyttää.",
      },
      {
        title: "Tila aina näkyvissä",
        text: "Hallintapaneelista näet, mitkä työkalut on yhdistetty ja mitkä kaipaavat uutta valtuutusta.",
      },
      {
        title: "Kasvava valikoima",
        text: "Uusia integraatioita tulee jatkuvasti. Ne, jotka eivät ole vielä käytössä, on merkitty selvästi.",
      },
    ],
    stepsTitle: "Näin yhdistät työkalun",
    steps: [
      {
        title: "Valitse työkalu",
        text: "Agentin sivulta tai integraatio-osiosta.",
      },
      {
        title: "Anna lupa",
        text: "Palveluntarjoaja avaa oman valtuutussivunsa: salasanaasi ei koskaan jaeta meille.",
      },
      {
        title: "Käytä keskustelussa",
        text: "Siitä lähtien agentti voi käyttää työkalua aina, kun pyydät.",
      },
    ],
    highlightsTitle: "Lyhyesti",
    relatedTitle: "Muut ominaisuudet",
    ctaTitle: "Tutustu koko valikoimaan",
    ctaText:
      "Katso, mitkä integraatiot ovat jo käytössä, mitkä tulossa ja mikä agentti niitä käyttää.",
    ctaLabel: "Näytä integraatiot",
    ctaHref: "/integrations",
  },
  chat: {
    metaTitle: "Chat, joka oikeasti tekee työt",
    metaDescription:
      "AgentCloudin chat ei jää vastauksiin: se etsii tuotteita, luo ostoskorilinkkejä, varaa aikoja, lähettää sähköposteja ja luo tiedostoja sinun hyväksynnälläsi.",
    badge: "Keskustelu",
    titleA: "Chat, joka",
    titleB: "oikeasti tekee työt",
    subtitle:
      "Muutakin kuin vastauksia: agentti etsii tuotteita, luo ostoskorilinkkejä, varaa aikoja, lähettää sähköposteja ja luo tiedostoja.",
    intro:
      "Keskustelu on ohjaamosi. Kirjoita omin sanoin, mitä tarvitset: agentti suunnittelee vaiheet, käyttää yhdistettyjä työkaluja ja näyttää tuloksen. Arkaluonteisimmat toiminnot käynnistyvät vasta, kun olet vahvistanut ne.",
    homeLink: "Takaisin etusivulle",
    benefitsTitle: "Mikä muuttuu chatbottiin verrattuna",
    benefits: [
      {
        title: "Oikeita toimintoja",
        text: "Ostoskori, tilaukset, sähköposti, kalenteri ja valmiit tiedostot: työ ei lopu tekstiin.",
      },
      {
        title: "Liitteet ja ääni",
        text: "Liitä kuvia tai tiedostoja tai sanele viestisi, ja tarkista kaikki ennen lähettämistä.",
      },
      {
        title: "Valmista jälkeä",
        text: "Näet luotujen asiakirjojen ja tiedostojen esikatselun ja lataat ne, kun tarvitset niitä.",
      },
      {
        title: "Ihminen vahvistaa",
        text: "Arkaluonteiset toimenpiteet käynnistyvät vain nimenomaisella hyväksynnälläsi.",
      },
    ],
    stepsTitle: "Näin käytät sitä",
    steps: [
      {
        title: "Kuvaile tavoite",
        text: "Omin sanoin, niin kuin selittäisit asian työkaverille.",
      },
      {
        title: "Agentti suunnittelee",
        text: "Se jakaa työn vaiheisiin ja hyödyntää käytössään olevia integraatioita.",
      },
      {
        title: "Sinä tarkistat ja hyväksyt",
        text: "Katso, mitä agentti teki, tarkenna suuntaa ja hyväksy toiminnot, jotka sitä vaativat.",
      },
    ],
    highlightsTitle: "Lyhyesti",
    relatedTitle: "Muut ominaisuudet",
    ctaTitle: "Kokeile keskustelua",
    ctaText:
      "14 päivän ilmaisessa kokeilussa saat 1 000 krediittiä kaikkien agenttien käyttöön: sillä näet hyvin, miten kaikki toimii.",
    ctaLabel: "Avaa keskustelu",
    ctaHref: "/chat",
  },
  dashboard: {
    metaTitle: "Hallintapaneeli, raportit ja viennit",
    metaDescription:
      "AgentCloudin hallintapaneeli: agenttien toiminta, kuukausikäyttö, integraatioiden tila ja tilaukset sekä raporttien vienti PDF- ja Excel-muotoon.",
    badge: "Hallintapaneeli",
    titleA: "Kaikki hallinnassa",
    titleB: "yhdellä näytöllä",
    subtitle:
      "Aktiiviset agentit, tehdyt työt, käyttö ja tilaukset: hallintapaneeli kokoaa yhteen kaiken, mitä päätöksiin tarvitset.",
    intro:
      "Kun agentit tekevät työtä, tarvitset paikan, josta näet, mitä ne tekivät, mitä ne kuluttivat ja mitä on yhdistetty. Täällä myös hallitset tilauksia ja lataat raportit PDF- ja Excel-muodossa.",
    homeLink: "Takaisin etusivulle",
    benefitsTitle: "Mitä sieltä löydät",
    benefits: [
      {
        title: "Historia ja toiminta",
        text: "Näet jokaisesta agentista, mitä se teki ja milloin, ilman keskustelujen kahlaamista.",
      },
      {
        title: "Vietävät raportit",
        text: "Vie tiedot PDF- ja Excel-muotoon jakamista tai arkistointia varten.",
      },
      {
        title: "Käyttö ja rajat",
        text: "Kuukausikäyttö ja paketin kiintiö ovat aina näkyvissä, ja saat varoituksen ennen rajojen täyttymistä.",
      },
      {
        title: "Tilaukset yhdessä paikassa",
        text: "Aktivoi, keskeytä tai peruuta yksittäisiä agentteja samassa näkymässä.",
      },
    ],
    stepsTitle: "Kolme osiota",
    steps: [
      {
        title: "Yleiskatsaus",
        text: "Aktiiviset agentit, viimeaikainen toiminta ja yhteyksiesi tila.",
      },
      {
        title: "Raportit",
        text: "Käyttö ja tulokset ajan mittaan sekä vienti PDF- ja Excel-muotoon.",
      },
      {
        title: "Tilaukset",
        text: "Voimassa olevat paketit, uusiutumiset ja maksutapa sekä pääsy laskutusportaaliin.",
      },
    ],
    highlightsTitle: "Lyhyesti",
    relatedTitle: "Muut ominaisuudet",
    ctaTitle: "Avaa hallintapaneeli",
    ctaText:
      "Jos sinulla ei ole vielä tiliä, luot sen ja aktivoit ensimmäisen agenttisi muutamassa minuutissa.",
    ctaLabel: "Siirry hallintapaneeliin",
    ctaHref: "/dashboard",
  },
  "agents-autonomous": {
    metaTitle: "Itsenäiset agentit: työ etenee, vaikka et ole paikalla",
    metaDescription:
      "AgentCloud toimii itsenäisesti: sinä ajoitat ajankohdat ja sisällön, agentti työskentelee taustalla, pyytää hyväksynnän tarvittaessa ja näyttää jokaisen toiminnon jälkikäteen vaihe vaiheelta.",
    badge: "Itsenäisyys",
    titleA: "Agentit, jotka tekevät töitä",
    titleB: "myös ilman sinua",
    subtitle:
      "Ajoitetut suoritukset, työ taustalla, toimintokohtaiset hyväksynnät ja vaiheittainen toisto: delegointia, joka jatkuu keskustelun jälkeenkin.",
    intro:
      "Tähän asti agentti työskenteli vain, kun olit itse keskustelussa. Nyt sinä päätät, kuinka pitkälle se menee: annat sille suunnitelman, ja se työskentelee valitseminasi aikoina, näyttää jokaisen toiminnon itsenäisyystason ja pysähtyy kysymään aina, kun todellisista vaikutuksista päättäminen kuuluu sinulle. Ja jos jokin menee pieleen, Toisto-näkymässä voit käydä suorituksen uudelleen läpi vaihe vaiheelta.",
    homeLink: "Takaisin etusivulle",
    benefitsTitle: "Mikä muuttuu",
    benefits: [
      {
        title: "Työskentelee sinun aikataulullasi",
        text: "Tunneittain tai päivittäin: agentti noudattaa antamiasi ohjeita valitsemallasi aikavyöhykkeellä, kesäaika huomioiden.",
      },
      {
        title: "Itsenäisyystasot L0–L3",
        text: "L0 tarkkailee, L1 ehdottaa, L2 toimii ja ilmoittaa, L3 on itsenäinen budjetin rajoissa: tason valitset aina sinä, ei koskaan järjestelmä.",
      },
      {
        title: "Hyväksyntä siellä, missä sillä on väliä",
        text: "Toiminnot, joilla on todellisia vaikutuksia, kuten sähköpostit, tilaukset ja laskut, kulkevat sinun kauttasi: hyväksy ehdotus, muokkaa sitä tai hylkää se.",
      },
      {
        title: "Täydellinen toisto",
        text: "Jokainen suoritus tallentuu lokiin: kulje aikajanaa vaihe vaiheelta ja näe suorituksen tarkat token- ja krediittimäärät.",
      },
    ],
    stepsTitle: "Näin se toimii",
    steps: [
      {
        title: "Luo ajoitus",
        text: "Valitse agentti ja kirjoita ohjeet ja aikataulu (valmis vaihtoehto tai edistynyt cron): seuraavat 5 suoritusta näkyvät heti.",
      },
      {
        title: "Aseta itsenäisyys",
        text: "Oletuksena luku on vapaata ja muutokset vaativat hyväksynnän. Kun olet hyväksynyt 10 toimintoa peräkkäin ilman muokkauksia, järjestelmä ehdottaa siirtoa tasolle L2, mutta päätös on aina sinun.",
      },
      {
        title: "Seuraa ja toista",
        text: "Mission Control näyttää suoritusten tilat reaaliajassa, ja Toisto-näkymässä käyt jokaisen vaiheen läpi jälkikäteen.",
      },
    ],
    highlightsTitle: "Lyhyesti",
    relatedTitle: "Muut ominaisuudet",
    ctaTitle: "Kokeile itsenäisiä agentteja",
    ctaText:
      "Aktivoi agentti, luo ensimmäinen ajoituksesi ja testaa sitä saman tien käynnistämällä suoritus käsin.",
    ctaLabel: "Siirry agentteihin",
    ctaHref: "/agents",
  },
};

export default copy;
