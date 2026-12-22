import type { IntegrationGuide } from "../../../integrations/guides";

const GOOGLE_UNVERIFIED = "Dacă Google afișează „aplicație neverificată”: apasă Avansat → Accesează AgentCloud (Advanced → Go to AgentCloud) ca să continui în siguranță.";

const guides: Record<string, IntegrationGuide> = {
  shopify: {
    provider: "shopify",
    whatItDoes: "Conectează-ți magazinul: agentul citește produse, creează coșuri și verifică comenzi.",
    time: "2 min",
    steps: [
      { title: "Pregătește", desc: "Ține la îndemână adresa magazinului: de ex. magazinul-tau.myshopify.com. Trebuie să fii administrator al magazinului." },
      { title: "Conectează", desc: "Apasă Conectează → introdu domeniul → autorizează pe Shopify (un clic)." },
      { title: "Încearcă", desc: "Revino aici: vei vedea Conectat. Cere-i agentului: găsește un produs sau creează un coș." },
    ],
    needHelp: "Dacă apare o eroare, verifică domeniul și că aplicația AgentCloud este aprobată.",
  },
  github: {
    provider: "github",
    whatItDoes: "Conectează GitHub: agentul citește repo-uri, PR-uri și issue-uri.",
    time: "1 min",
    steps: [
      { title: "Pregătește", desc: "Ai nevoie de un cont GitHub. Autentifică-te pe github.com înainte de conectare." },
      { title: "Conectează", desc: "Apasă Conectează → autorizează AgentCloud pe GitHub → revino aici." },
      { title: "Încearcă", desc: "Conectat. Cere: arată-mi repo-urile sau creează un issue." },
    ],
  },
  clickup: {
    provider: "clickup",
    whatItDoes: "Conectează ClickUp: agentul creează sarcini și îți organizează proiectele.",
    time: "2 min",
    steps: [
      { title: "Pregătește", desc: "Ai nevoie de un cont ClickUp: merge și planul Free. Autentifică-te mai întâi pe clickup.com." },
      { title: "Conectează", desc: "Apasă Conectează → alege Workspace-ul de autorizat → revino aici." },
      { title: "Încearcă", desc: "Conectat. Cere: creează o sarcină de test în spațiul meu." },
    ],
  },
  asana: {
    provider: "asana",
    whatItDoes: "Conectează Asana: agentul creează sarcini și actualizează proiecte.",
    time: "2 min",
    steps: [
      { title: "Pregătește", desc: "Ai nevoie de un cont Asana. Autentifică-te mai întâi pe app.asana.com." },
      { title: "Conectează", desc: "Apasă Conectează → autorizează AgentCloud pe Asana → revino aici." },
      { title: "Încearcă", desc: "Conectat. Cere: creează o sarcină de test în proiectul meu." },
    ],
  },
  gmail: {
    provider: "gmail",
    whatItDoes: "Conectează-ți e-mailul: agentul citește, sortează și pregătește ciorne de răspuns.",
    time: "1 min",
    steps: [
      { title: "Pregătește", desc: "Folosește contul tău Google. Nu ai nicio parolă de copiat." },
      { title: "Conectează", desc: "Apasă Conectează Google → permite Gmail și Calendar (ecranul Google)." },
      { title: "Încearcă", desc: "Vei vedea adresa de e-mail conectată. Cere: sortează e-mailurile de azi." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googlecalendar: {
    provider: "googlecalendar",
    whatItDoes: "Conectează-ți calendarul: agentul programează întâlniri și verifică disponibilitatea.",
    time: "1 min",
    steps: [
      { title: "Pregătește", desc: "Același cont Google ca la Gmail. Un singur cont este de ajuns." },
      { title: "Conectează", desc: "Apasă Conectează Google → permite accesul la calendar." },
      { title: "Încearcă", desc: "Conectat. Încearcă: adaugă un eveniment mâine la ora 15:00." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  hubspot: {
    provider: "hubspot",
    whatItDoes: "Conectează-ți CRM-ul: agentul citește și creează contacte.",
    time: "2 min",
    steps: [
      { title: "Pregătește", desc: "Ai nevoie de un cont HubSpot (merge și cel gratuit). Autentifică-te mai întâi." },
      { title: "Conectează", desc: "Apasă Conectează → alege contul HubSpot → autorizează." },
      { title: "Încearcă", desc: "Conectat. Cere-i lui Lead Capture: creează un contact de test." },
    ],
  },
  notion: {
    provider: "notion",
    whatItDoes: "Conectează-ți paginile Notion: agentul citește, creează și actualizează documente.",
    time: "2 min",
    steps: [
      { title: "Pregătește", desc: "Deschide Notion și ține spațiul de lucru pregătit." },
      { title: "Conectează", desc: "Apasă Conectează → selectează paginile de partajat → permite." },
      { title: "Încearcă", desc: "Conectat. Cere: creează o notă în Notion cu rezumatul de azi." },
    ],
    needHelp: "Dacă nu vezi nicio pagină, partajează paginile cu integrarea AgentCloud în Notion.",
  },
  googlesheets: {
    provider: "googlesheets",
    whatItDoes: "Conectează Google Sheets: agentul citește, scrie și creează rapoarte.",
    time: "1 min",
    steps: [
      { title: "Pregătește", desc: "Un cont Google. Niciun fișier de încărcat." },
      { title: "Conectează", desc: "Apasă Conectează → permite Sheets (foi de calcul) pe Google." },
      { title: "Încearcă", desc: "Conectat. Încearcă: citește ultimul rând din foaia mea de vânzări." },
    ],
  },
  slack: {
    provider: "slack",
    whatItDoes: "Conectează Slack: agentul trimite notificări echipei tale.",
    time: "2 min",
    steps: [
      { title: "Pregătește", desc: "Trebuie să fii administrator sau să ai voie să adaugi aplicații în Slack." },
      { title: "Conectează", desc: "Apasă Conectează → alege spațiul de lucru → autorizează botul." },
      { title: "Încearcă", desc: "Conectat. Cere: anunță echipa pe Slack despre noul lead." },
    ],
  },
  googledrive: {
    provider: "googledrive",
    whatItDoes: "Conectează Google Drive: agentul îți găsește fișierele și le citește conținutul.",
    time: "1 min",
    steps: [
      { title: "Pregătește", desc: "Un cont Google. Niciun fișier de încărcat." },
      { title: "Conectează", desc: "Apasă Conectează → autorizează Google Drive. Vei vedea două elemente: citirea fișierelor și crearea fișierelor." },
      { title: "Încearcă", desc: "Conectat. Cere: găsește documentul meu cu bugetul și rezumă-l." },
    ],
    needHelp: "Dacă un fișier nu apare, verifică să nu fie în coșul de gunoi și ca agentul să aibă permisiune de citire.",
  },
  airtable: {
    provider: "airtable",
    whatItDoes: "Conectează Airtable: agentul îți citește bazele, tabelele și înregistrările.",
    time: "2 min",
    steps: [
      { title: "Pregătește", desc: "Un cont Airtable. Cel puțin o bază trebuie să fie partajată cu integrarea." },
      { title: "Conectează", desc: "Apasă Conectează → autorizează pe Airtable → alege bazele de partajat." },
      { title: "Încearcă", desc: "Conectat. Cere: câte tabele are baza mea CRM? Apoi: arată înregistrările cu Status: Open." },
    ],
    needHelp: "Dacă o bază nu apare, reține că trebuie partajată cu integrarea: deschide baza → Share → adaugă integrarea.",
  },
  trello: {
    provider: "trello",
    whatItDoes: "Conectează Trello: agentul îți citește panourile și cardurile, cu termenele lor.",
    time: "1 min",
    steps: [
      { title: "Pregătește", desc: "Un cont Trello. Nimic de pregătit: doar autorizezi." },
      { title: "Conectează", desc: "Apasă Conectează → autorizează pe Trello → Permite (Allow). Conexiunea durează 30 de zile." },
      { title: "Încearcă", desc: "Conectat. Cere: ce panouri am? Apoi: arată cardurile cu termen săptămâna aceasta." },
    ],
    needHelp: "Tokenul Trello expiră după 30 de zile și nu se reînnoiește singur: când agentul îți spune că a expirat conexiunea, apasă din nou Conectează.",
  },
  woocommerce: {
    provider: "woocommerce",
    whatItDoes: "Conectează WooCommerce: agentul citește produsele, comenzile și clienții magazinului tău.",
    time: "3 min",
    steps: [
      {
        title: "Pregătește",
        desc: "Două verificări, altfel nu pornește. 1) Setări → Legături permanente (Settings → Permalinks): alege orice în afară de „Simplu” (Plain), altfel adresa de autorizare nu există și WooCommerce răspunde cu 404. 2) Aprobă ca Administrator sau Manager al magazinului (Shop Manager): cu un rol inferior, WooCommerce spune că nu ai permisiunea și nu afișează nimic.",
      },
      {
        title: "Conectează",
        desc: "Lipește mai jos DOAR domeniul magazinului tău (https://magazinul-tau.com, fără /wp-admin) și apasă butonul. Vei ajunge în WooCommerce, unde vei vedea că AgentCloud dorește să se conecteze la magazinul tău, cu permisiuni doar de citire: verifică să apară dedesubt domeniul www.agentcloud.agency și apasă Aprobă (Approve). Nu introduci nicio cheie aici: WooCommerce generează datele de acces și ni le trimite după aprobare.",
      },
      { title: "Încearcă", desc: "Conectat. Cere: ce comenzi sunt în procesare? Apoi: arată produsele fără stoc. Dacă pe card rămâne „Aprobare primită”, reîncarcă pagina: datele de acces sosesc printr-o cerere separată." },
    ],
    needHelp: "Dacă ecranul de autorizare nu apare: verifică legăturile permanente (Setări → Legături permanente (Settings → Permalinks), nu „Simplu” (Plain)) și rolul celui care aprobă (este necesar Administrator sau Manager al magazinului (Shop Manager)). Dacă aprobarea reușește, dar cardul rămâne în așteptare, datele de acces nu au sosit încă: reîncarcă pagina.",
  },
  mailchimp: {
    provider: "mailchimp",
    whatItDoes: "Conectează Mailchimp: agentul îți citește audiențele, statisticile și campaniile.",
    time: "2 min",
    steps: [
      {
        title: "Pregătește",
        desc: "În Mailchimp deschide Account → Extras → OAuth2 → înregistrează o integrare. Copiază API Key și Client Secret.",
      },
      { title: "Conectează", desc: "Apasă Conectează → autorizează pe Mailchimp. Nu ai nevoie de un plan plătit." },
      { title: "Încearcă", desc: "Conectat. Cere: câte persoane sunt în audiența mea? Apoi: cum a mers ultima campanie?" },
    ],
    needHelp: "Dacă o audiență nu apare, integrarea OAuth2 are nevoie de permisiuni Read-Write. Contacte doar cu acord explicit; programarea și trimiterea campaniilor cer mereu aprobarea în chat și sunt blocate dacă verificarea de conformitate este roșie.",
  },
  googledocs: {
    provider: "googledocs",
    whatItDoes: "Conectează Google Docs: agentul creează documente și adaugă conținut și tabele.",
    time: "1 min",
    steps: [
      { title: "Pregătește", desc: "Ai nevoie de un cont Google. Niciun fișier de încărcat." },
      { title: "Conectează", desc: "Apasă Conectează → permite Docs (doar fișierele create de aplicație și cele pe care le deschizi). Fără acces la tot Drive-ul tău." },
      { title: "Încearcă", desc: "Conectat. Cere: creează un document cu raportul de azi. Din chat poți salva un fișier și cu „Salvează în Google Docs”." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googleforms: {
    provider: "googleforms",
    whatItDoes: "Conectează Google Forms: agentul creează formulare de leaduri, adaugă întrebări și citește răspunsurile.",
    time: "1 min",
    steps: [
      { title: "Pregătește", desc: "Ai nevoie de un cont Google. Gândește-te la titlul și întrebările formularului." },
      { title: "Conectează", desc: "Apasă Conectează → permite Forms și Răspunsuri (răspunsurile, doar pentru citire)." },
      { title: "Încearcă", desc: "Conectat. Cere: creează un formular de contact cu nume, e-mail și mesaj. Fiecare formular include nota de confidențialitate." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googleanalytics: {
    provider: "googleanalytics",
    whatItDoes: "Conectează Google Analytics: agentul citește traficul, paginile de top și conversiile (doar citire).",
    time: "2 min",
    steps: [
      { title: "Pregătește", desc: "Ai nevoie de un cont Google cu acces la o proprietate GA4. Deschide analytics.google.com ca să verifici." },
      { title: "Conectează", desc: "Apasă Conectează → permite citirea datelor Analytics (doar citire, fără modificări)." },
      { title: "Încearcă", desc: "Conectat. Cere: ce proprietăți poți vedea? Apoi: cum a fost traficul în ultimele 28 de zile?" },
    ],
    needHelp: "Dacă nu vezi nicio proprietate, contul Google conectat trebuie să aibă acces la proprietate în GA4 (Administrator → Gestionarea accesului (Admin → Access management)). Se afișează doar date agregate.",
  },
  microsoftoutlook: {
    provider: "microsoftoutlook",
    whatItDoes: "Conectează Outlook: agentul citește e-mailuri, pregătește ciorne de răspuns și îți gestionează calendarul Microsoft.",
    time: "2 min",
    steps: [
      { title: "Pregătește", desc: "Ai nevoie de un cont Microsoft (merge și unul gratuit outlook.com). Autentifică-te pe outlook.com înainte de conectare." },
      { title: "Conectează", desc: "Apasă Conectează → autentifică-te cu Microsoft → permite Mail și Calendar (doar acestea, fără fișiere). Îl poți conecta chiar dacă folosești deja Microsoft 365 pentru documente: sunt două acorduri separate." },
      { title: "Încearcă", desc: "Conectat. Cere: am e-mailuri necitite? Apoi: creează un eveniment mâine la ora 15:00. Trimiterea e-mailurilor cere mereu aprobarea ta în chat." },
    ],
    needHelp: "Dacă vezi o eroare de permisiuni, conectează Microsoft Outlook din această pagină (Microsoft 365 pentru fișiere nu este de ajuns). Dacă Microsoft cere acordul administratorului, organizația ta îl impune: întreabă-ți administratorul IT.",
  },
};

export default guides;
