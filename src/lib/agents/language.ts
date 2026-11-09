/**
 * Politica di lingua delle risposte degli agenti.
 *
 * Regola: l'agente risponde nella lingua dell'ultimo messaggio dell'utente e,
 * quando quel messaggio non ne indica una (una parola sola, un nome proprio, un
 * numero, un'emoji), in quella della piattaforma.
 *
 * Perché la lingua la decide il codice e non il modello: i system prompt degli
 * agenti (`registry.ts`) sono in inglese ma contengono esempi, etichette ed
 * elenchi in italiano, e i risultati dei tool sono in italiano (vedi
 * `tools.ts`). Lasciata al modello, la scelta seguiva quel materiale: con la
 * piattaforma in tedesco e un messaggio in inglese la risposta arrivava in
 * italiano. Qui la lingua viene rilevata dal messaggio e scritta in chiaro nel
 * prompt, così la direttiva è un ordine esplicito — e verificabile con un test.
 *
 * La lingua della piattaforma è quella risolta dal cookie `agentcloud_locale`
 * (`getLocale()`), quindi segue il selettore di lingua dell'interfaccia.
 */
import type { Locale } from "@/lib/i18n/constants";
import { LOCALES } from "@/lib/i18n/constants";

/**
 * Parole funzione e lessico frequente per lingua. Servono solo a capire in che
 * lingua è scritto il messaggio: restano fuori i termini condivisi da più
 * lingue quando non aiutano a distinguerle ("la", "un").
 */
const STOPWORDS: Record<Locale, string[]> = {
  it: [
    "il", "lo", "gli", "della", "delle", "degli", "nella", "nello", "alla",
    "che", "chi", "cui", "per", "non", "sono", "posso", "puoi", "vorrei",
    "voglio", "come", "cosa", "perché", "mio", "mia", "miei", "tuo", "tua",
    "tuoi", "grazie", "ciao", "salve", "più", "questo", "questa", "anche",
    "sempre", "devo", "devi", "fare", "fatto", "ordini", "prodotti", "clienti",
    "vendite", "negozio", "aiutarmi", "aiutarti", "spiegami", "dimmi", "senza",
    "dopo", "prima", "molto", "tutto", "niente", "adesso", "quindi", "invece",
    // Lessico di commercio e supporto, escluse le parole condivise con altre
    // lingue ("problema", "clienti", "su", "mi"): un solo indizio estraneo non
    // deve far scivolare un messaggio italiano in un'altra lingua.
    "ho", "con", "ordine", "spedizione", "consegna", "reso", "rimborso",
    "prezzo", "fattura", "prodotto", "quanto", "quando", "dove", "bene",
    "aiuto", "oggi", "domani", "subito", "gentile", "saluti",
  ],
  en: [
    "the", "and", "you", "your", "yours", "with", "for", "this", "that",
    "are", "can", "could", "would", "should", "what", "how", "why", "when",
    "need", "want", "please", "thanks", "thank", "hello", "help", "my",
    "have", "has", "does", "about", "from", "into", "over", "give", "show",
    "tell", "make", "set", "which", "there", "order", "orders", "store",
    // Parole che compaiono nei messaggi BREVI (una frase: "How do I return an
    // item I bought 40 days ago?"): senza queste il messaggio non superava la
    // soglia e la risposta finiva nella lingua della piattaforma. Restano fuori
    // i termini condivisi con altre lingue supportate ("in", "was",
    // "problem", "question").
    "do", "i", "is", "it", "to", "of", "on", "at", "be", "were", "they",
    "them", "we", "us", "if", "so", "but", "not", "hi", "hey", "get",
    "got", "will", "just", "also", "still", "when", "where", "who", "buy",
    "bought", "return", "returns", "refund", "refunds", "item", "items",
    "day", "days", "product", "products", "read", "write", "put", "say",
    "see", "look", "work", "works", "working", "issue", "issues", "ready",
  ],
  es: [
    "el", "los", "las", "que", "para", "por", "puedes", "puedo", "necesito",
    "quiero", "gracias", "hola", "cómo", "qué", "está", "están", "tengo",
    "mis", "tus", "porque", "más", "muy", "conmigo", "ayúdame", "dime",
    "hacer", "hecho", "pedidos", "productos", "clientes", "ventas", "tienda",
    "también", "siempre", "debo", "debes", "después", "antes", "mucho",
    "todo", "nada", "ahora", "entonces", "cuando", "dónde", "quién",
    "producto", "pedido", "pedidos", "venta", "precio", "devolver", "cambiar",
    "gustaría", "días", "día", "puede", "tiene", "rembolso", "factura",
  ],
  de: [
    "der", "die", "das", "und", "ich", "nicht", "für", "mit", "ein", "eine",
    "einen", "du", "sie", "wir", "ist", "sind", "kann", "kannst", "könnte",
    "wie", "was", "auf", "von", "dass", "wenn", "haben", "habe", "hast",
    "möchte", "will", "bitte", "danke", "hilfe", "helfen", "meine", "mein",
    "dein", "deine", "auch", "immer", "muss", "musst", "machen", "gemacht",
    "bestellungen", "produkte", "kunden", "umsatz", "bestellung", "nach", "vor",
    "sehr", "alles", "nichts", "jetzt", "dann", "wann", "wo", "wer",
    "frage", "lieferung", "rechnung", "stornieren", "termin", "preis",
    "produkt", "problem", "bestellung", "was", "kostet",
  ],
  fr: [
    "les", "des", "une", "est", "sont", "que", "qui", "quoi", "vous", "nous",
    "pour", "avec", "dans", "comment", "merci", "bonjour", "salut", "besoin",
    "peux", "pouvez", "veux", "voudrais", "mon", "ma", "mes", "votre", "vos",
    "aussi", "toujours", "dois", "devez", "faire", "fait", "commandes",
    "produits", "clients", "ventes", "boutique", "après", "avant", "beaucoup",
    "tout", "rien", "maintenant", "donc", "quand", "où", "commande",
    "je", "pas", "remboursement", "facture", "annuler", "produit", "jour",
    "jours", "semaine", "devis", "prix", "livraison",
  ],
  // Le dieci lingue aggiunte dopo le cinque core. Per cinese e giapponese il
  // lessico conta poco (non separano le parole con spazi): lì decide lo script
  // Unicode qui sotto. Le altre hanno un elenco vero, così un messaggio breve
  // ("Ho bisogno di aiuto") viene riconosciuto senza ambiguità.
  zh: [
    "的", "了", "我", "你", "您", "是", "在", "和", "有", "不", "吗", "呢",
    "请", "谢谢", "你好", "订单", "产品", "客户", "退货", "退款", "发票",
    "价格", "配送", "帮助", "怎么", "什么", "为什么", "哪里", "现在", "今天",
  ],
  ja: [
    "の", "は", "を", "に", "が", "で", "と", "も", "から", "まで", "です",
    "ます", "ありがとう", "こんにちは", "注文", "商品", "顧客", "返品",
    "返金", "請求書", "価格", "配送", "助け", "どう", "何", "なぜ", "どこ",
    "今", "今日", "明日", "ください",
  ],
  ru: [
    "и", "в", "не", "на", "что", "я", "он", "она", "это", "как", "для",
    "с", "по", "из", "у", "к", "но", "или", "если", "то", "так", "все",
    "ещё", "уже", "только", "очень", "спасибо", "привет", "помощь", "помоги",
    "хочу", "нужно", "можете", "можешь", "заказ", "заказы", "товары",
    "клиенты", "продажи", "магазин", "возврат", "отмена", "счёт", "цена",
    "доставка", "сегодня", "завтра", "сейчас", "где", "когда", "почему",
  ],
  fi: [
    "ja", "on", "ei", "en", "että", "se", "hän", "me", "te", "he", "kun",
    "jos", "mutta", "tai", "myös", "voi", "voit", "haluan", "haluat",
    "tarvitsen", "kiitos", "hei", "moi", "mikä", "miten", "miksi", "milloin",
    "missä", "tilaus", "tilaukset", "tuotteet", "asiakkaat", "myynti",
    "kauppa", "palautus", "hyvitys", "lasku", "hinta", "toimitus", "apua",
    "auttaa", "paljon", "kaikki", "nyt", "sitten", "ennen", "jälkeen",
    "päivä", "viikko",
  ],
  ro: [
    "și", "să", "nu", "este", "sunt", "un", "o", "cu", "pentru", "de", "la",
    "în", "pe", "care", "ce", "cum", "când", "unde", "pot", "poți", "vreau",
    "vrei", "am", "ai", "are", "mulțumesc", "salut", "bună", "ajutor",
    "ajută", "comandă", "comenzi", "produse", "clienți", "vânzări", "magazin",
    "retur", "rambursare", "factură", "preț", "livrare", "astăzi", "mâine",
    "acum", "toate", "foarte", "dar", "sau", "dacă", "că",
  ],
  hu: [
    "a", "az", "és", "nem", "van", "vannak", "egy", "hogy", "de", "ha",
    "vagy", "is", "még", "már", "csak", "én", "te", "ő", "mi", "ti", "ők",
    "kérem", "köszönöm", "szia", "helló", "segítség", "segíts", "szeretnék",
    "akarok", "tudok", "tudsz", "hogyan", "miért", "mikor", "hol", "rendelés",
    "rendelések", "termékek", "ügyfelek", "eladások", "bolt", "visszaküldés",
    "visszatérítés", "számla", "ár", "szállítás", "ma", "holnap", "most",
    "minden", "nagyon",
  ],
  ar: [
    "في", "من", "على", "إلى", "عن", "أن", "إن", "هو", "هي", "هذا", "هذه",
    "التي", "الذي", "مع", "لا", "ما", "كيف", "لماذا", "أين", "متى", "أريد",
    "أحتاج", "شكرا", "مرحبا", "طلب", "طلبات", "منتجات", "عملاء", "مبيعات",
    "متجر", "إرجاع", "استرداد", "فاتورة", "سعر", "توصيل", "اليوم", "غدا",
    "الآن", "مساعدة", "ساعدني",
  ],
  sk: [
    "a", "aj", "je", "sú", "nie", "že", "sa", "na", "do", "za", "pre", "od",
    "pri", "ako", "čo", "kedy", "kde", "prečo", "chcem", "chceš", "môžem",
    "môžeš", "mám", "máš", "ďakujem", "ahoj", "pomoc", "pomôž", "objednávka",
    "objednávky", "produkty", "zákazníci", "predaj", "obchod", "vrátenie",
    "refundácia", "faktúra", "cena", "doručenie", "dnes", "zajtra", "teraz",
    "všetko", "veľmi", "ale", "alebo", "ak",
  ],
  pl: [
    "i", "w", "na", "z", "do", "nie", "jest", "są", "że", "się", "jak", "co",
    "kiedy", "gdzie", "dlaczego", "chcę", "chcesz", "mogę", "możesz", "mam",
    "masz", "dziękuję", "cześć", "pomoc", "pomóż", "zamówienie", "zamówienia",
    "produkty", "klienci", "sprzedaż", "sklep", "zwrot", "refundacja",
    "faktura", "cena", "dostawa", "dziś", "jutro", "teraz", "wszystko",
    "bardzo", "ale", "lub", "jeśli", "tak",
  ],
  el: [
    "και", "να", "δεν", "είναι", "το", "η", "ο", "τα", "οι", "σε", "για",
    "με", "από", "που", "τι", "πώς", "γιατί", "πότε", "πού", "θέλω",
    "χρειάζομαι", "μπορώ", "μπορείς", "ευχαριστώ", "γεια", "βοήθεια",
    "παραγγελία", "παραγγελίες", "προϊόντα", "πελάτες", "πωλήσεις",
    "κατάστημα", "επιστροφή", "τιμολόγιο", "τιμή", "παράδοση", "σήμερα",
    "αύριο", "τώρα", "όλα", "πολύ", "αλλά", "ή", "αν",
  ],
};

/** Segni che appartengono a una sola delle lingue supportate. */
const SCRIPTS: { locale: Locale; pattern: RegExp; weight: number }[] = [
  { locale: "es", pattern: /[ñ¿¡]/i, weight: 3 },
  { locale: "de", pattern: /ß/, weight: 3 },
  { locale: "fr", pattern: /[çœ]/, weight: 2 },
  { locale: "de", pattern: /[äöü]/i, weight: 1 },
  { locale: "fr", pattern: /[àèêëîïôûù]/, weight: 1 },
  { locale: "it", pattern: /[àèéìòù]/, weight: 1 },
  // Scritture non latine: un solo carattere basta a decidere, quindi peso alto.
  { locale: "ja", pattern: /[\u3040-\u30ff]/, weight: 5 }, // hiragana + katakana
  { locale: "zh", pattern: /[\u4e00-\u9fff]/, weight: 3 }, // han (senza kana = cinese)
  { locale: "ru", pattern: /[\u0400-\u04ff]/, weight: 5 }, // cirillico
  { locale: "ar", pattern: /[\u0600-\u06ff]/, weight: 5 }, // arabo
  { locale: "el", pattern: /[\u0370-\u03ff]/, weight: 5 }, // greco
  // Diacritici distintivi delle lingue latine aggiunte.
  { locale: "ro", pattern: /[ăâîșțşţ]/i, weight: 3 },
  { locale: "hu", pattern: /[őű]/i, weight: 3 },
  { locale: "sk", pattern: /[ľĺŕôť]/i, weight: 3 },
  { locale: "pl", pattern: /[ąćęłńśźż]/i, weight: 3 },
  { locale: "fi", pattern: /[äö]/i, weight: 1 },
];

const INDEX: Record<Locale, Set<string>> = Object.fromEntries(
  LOCALES.map((locale) => [locale, new Set(STOPWORDS[locale])]),
) as Record<Locale, Set<string>>;

/**
 * Sotto questo punteggio il messaggio non è abbastanza per decidere.
 *
 * Era 2, ma una frase breve in inglese — "How do I return an item I bought 40
 * days ago?" — contiene un solo stopword della sua lingua e finiva quindi nel
 * fallback (lingua della piattaforma): un cliente che scriveva in inglese
 * riceveva la risposta in italiano. Con 1 decide anche un solo indizio, e i casi
 * davvero ambigui restano coperti: un numero, un emoji o una parola condivisa
 * (\(ok\), \(no\), un nome proprio) danno punteggio 0, e in caso di parità fra
 * due lingue si continua a tornare `null`.
 */
const MIN_SCORE = 1;

/**
 * Lingua del testo, oppure `null` quando il testo non la indica (una parola
 * sola, un nome proprio, un numero) o quando due lingue sono in parità.
 */
export function detectLanguage(text: string): Locale | null {
  if (!text) return null;
  const lowered = text.toLowerCase();
  // `\p{L}` invece di `a-z`: senza questo le parole con diacritici delle
  // lingue aggiunte (ș, ő, ą, ...) venivano spezzate e non trovavano la voce
  // nello stopword index. I testi CJK restano un token unico, ma per quelli
  // decide lo script Unicode in `SCRIPTS`.
  const tokens = lowered
    .split(/[^\p{L}\p{M}']+/u)
    .filter((token) => token.length > 1);

  const scores = Object.fromEntries(
    LOCALES.map((locale) => [locale, 0]),
  ) as Record<Locale, number>;

  for (const token of tokens) {
    for (const locale of LOCALES) {
      if (INDEX[locale].has(token)) scores[locale] += 1;
    }
  }
  for (const { locale, pattern, weight } of SCRIPTS) {
    if (pattern.test(text)) scores[locale] += weight;
  }

  const ranked = [...LOCALES].sort((a, b) => scores[b] - scores[a]);
  const [best, second] = ranked;
  if (scores[best] < MIN_SCORE || scores[best] === scores[second]) return null;
  return best;
}

/**
 * Ultimo messaggio dell'utente con contenuto testuale. I messaggi possono
 * contenere blocchi tool (array), che non indicano la lingua della
 * conversazione: vengono saltati.
 */
export function lastUserText(
  messages: readonly { role: string; content: unknown }[],
): string | undefined {
  for (let i = messages.length - 1; i >= 0; i--) {
    const message = messages[i];
    if (message?.role !== "user") continue;
    if (typeof message.content === "string") return message.content;
    if (Array.isArray(message.content)) {
      const arr = message.content as { type?: string; text?: string }[];
      const text = arr.filter((b) => b.type === "text").map((b) => b.text ?? "").join("\n");
      if (text) return text;
    }
  }
  return undefined;
}

/**
 * Lingua della risposta: quella dell'ultimo messaggio dell'utente, con la
 * lingua della piattaforma come default quando il messaggio non la indica.
 */
export function replyLanguage(
  platformLocale: Locale,
  lastUserMessage?: string,
): Locale {
  if (!lastUserMessage) return platformLocale;
  return detectLanguage(lastUserMessage) ?? platformLocale;
}

/**
 * Direttiva aggiunta in coda al system prompt, scritta nella lingua della
 * risposta: chiudere il prompt nella lingua attesa rinforza l'ordine.
 */
const DIRECTIVES: Record<Locale, string> = {
  it:
    "Lingua: rispondi in italiano. È la lingua dell'ultimo messaggio " +
    "dell'utente o, quando quel messaggio non ne indica una, la lingua della " +
    "piattaforma. Non mescolare le lingue nella stessa risposta: esempi e " +
    "risultati degli strumenti possono essere in un'altra lingua, la tua " +
    "risposta resta in italiano. Non aggiungere frasi, domande o inviti " +
    "finali in un'altra lingua: ogni riga è in italiano, anche una domanda " +
    "breve di chiusura.",
  en:
    "Language: answer in English. That is the language of the user's latest " +
    "message, or — when that message does not indicate one — the platform " +
    "language. Never mix languages in the same answer: examples and tool " +
    "results may be in another language, your answer stays in English. Never " +
    "append sentences, questions or closing lines in another language: every " +
    "line is in English, including a short follow-up question.",
  es:
    "Idioma: responde en español. Es el idioma del último mensaje del usuario " +
    "o, si ese mensaje no indica ninguno, el idioma de la plataforma. No " +
    "mezcles idiomas en la misma respuesta: los ejemplos y los resultados de " +
    "las herramientas pueden estar en otro idioma, tu respuesta sigue en español. " +
    "No añadas frases, preguntas ni cierres en otro idioma: cada línea está en " +
    "español, incluso una pregunta breve.",
  de:
    "Sprache: Antworte auf Deutsch. Das ist die Sprache der letzten Nachricht " +
    "des Nutzers oder, wenn diese Nachricht keine erkennen lässt, die Sprache " +
    "der Plattform. Mische niemals mehrere Sprachen in einer Antwort: Beispiele " +
    "und Tool-Ergebnisse können in einer anderen Sprache sein, deine Antwort " +
    "bleibt auf Deutsch. Hänge keine Sätze, Fragen oder Schlusszeilen in einer " +
    "anderen Sprache an: jede Zeile ist auf Deutsch, auch eine kurze Rückfrage.",
  fr:
    "Langue : répondez en français. C'est la langue du dernier message de " +
    "l'utilisateur ou, si ce message n'en indique aucune, celle de la " +
    "plateforme. Ne mélangez jamais plusieurs langues dans la même réponse : " +
    "les exemples et les résultats des outils peuvent être dans une autre " +
    "langue, votre réponse reste en français. N'ajoutez pas de phrases, de " +
    "questions ni de formules de conclusion dans une autre langue : chaque " +
    "ligne est en français, même une courte question.",
  zh:
    "语言：用中文回答。中文是用户最后一条消息的语言；如果那条消息没有表明语言，" +
    "则使用平台语言。不要在同一条回答中混用多种语言：示例和工具结果可能使用其他" +
    "语言，但你的回答始终是中文。不要添加其他语言的句子、问题或结束语：每一行都" +
    "是中文，包括简短的追问。",
  ja:
    "言語：日本語で回答してください。日本語はユーザーの最後のメッセージの言語、" +
    "またはそのメッセージに言語の指定がない場合はプラットフォームの言語です。" +
    "同じ回答の中で言語を混ぜないでください。例やツールの結果が別の言語でも、" +
    "回答は常に日本語です。別の言語で文や質問、締めくくりの一言を追加しないで" +
    "ください。短い確認の質問も含め、すべての行を日本語にしてください。",
  ru:
    "Язык: отвечайте по-русски. Это язык последнего сообщения пользователя или, " +
    "если в нём язык не указан, язык платформы. Никогда не смешивайте языки в " +
    "одном ответе: примеры и результаты инструментов могут быть на другом языке, " +
    "но ваш ответ остаётся на русском. Не добавляйте фразы, вопросы или " +
    "заключения на другом языке: каждая строка — на русском, даже короткий " +
    "уточняющий вопрос.",
  fi:
    "Kieli: vastaa suomeksi. Se on käyttäjän viimeisimmän viestin kieli tai, " +
    "jos viesti ei ilmaise kieltä, alustan kieli. Älä koskaan sekoita kieliä " +
    "samassa vastauksessa: esimerkit ja työkalujen tulokset voivat olla toisella " +
    "kielellä, mutta vastauksesi pysyy suomeksi. Älä lisää lauseita, kysymyksiä " +
    "tai lopetuksia toisella kielellä: jokainen rivi on suomeksi, myös lyhyt " +
    "tarkentava kysymys.",
  ro:
    "Limbă: răspunde în română. Este limba ultimului mesaj al utilizatorului " +
    "sau, dacă mesajul nu indică una, limba platformei. Nu amesteca niciodată " +
    "limbile în același răspuns: exemplele și rezultatele instrumentelor pot fi " +
    "în altă limbă, dar răspunsul tău rămâne în română. Nu adăuga propoziții, " +
    "întrebări sau formule de încheiere în altă limbă: fiecare rând este în " +
    "română, chiar și o scurtă întrebare de clarificare.",
  hu:
    "Nyelv: válaszolj magyarul. Ez a felhasználó utolsó üzenetének nyelve, vagy " +
    "ha az üzenet nem jelöl nyelvet, a platform nyelve. Soha ne keverj több " +
    "nyelvet ugyanabban a válaszban: a példák és az eszközök eredményei más " +
    "nyelven lehetnek, a válaszod magyar marad. Ne fűzz hozzá más nyelvű " +
    "mondatokat, kérdéseket vagy záró sorokat: minden sor magyar, még egy rövid " +
    "visszakérdezés is.",
  ar:
    "اللغة: أجب بالعربية. العربية هي لغة آخر رسالة للمستخدم أو، عندما لا تحدد " +
    "تلك الرسالة لغة، لغة المنصة. لا تخلط بين اللغات في الرد نفسه: قد تكون " +
    "الأمثلة ونتائج الأدوات بلغة أخرى، لكن ردك يبقى بالعربية. لا تضف جملاً أو " +
    "أسئلة أو عبارات ختامية بلغة أخرى: كل سطر بالعربية، حتى السؤال القصير.",
  sk:
    "Jazyk: odpovedaj v slovenčine. Je to jazyk poslednej správy používateľa " +
    "alebo, ak táto správa jazyk neuvádza, jazyk platformy. Nikdy nemiešaj " +
    "jazyky v tej istej odpovedi: príklady a výsledky nástrojov môžu byť v " +
    "inom jazyku, tvoja odpoveď zostáva v slovenčine. Nepridávaj vety, otázky " +
    "ani záverečné riadky v inom jazyku: každý riadok je v slovenčine, aj krátka " +
    "doplňujúca otázka.",
  pl:
    "Język: odpowiadaj po polsku. To język ostatniej wiadomości użytkownika " +
    "lub, gdy ta wiadomość nie wskazuje języka, język platformy. Nigdy nie " +
    "mieszaj języków w tej samej odpowiedzi: przykłady i wyniki narzędzi mogą " +
    "być w innym języku, ale Twoja odpowiedź pozostaje po polsku. Nie dodawaj " +
    "zdań, pytań ani zakończeń w innym języku: każdy wiersz jest po polsku, " +
    "nawet krótkie pytanie doprecyzowujące.",
  el:
    "Γλώσσα: απάντησε στα ελληνικά. Είναι η γλώσσα του τελευταίου μηνύματος του " +
    "χρήστη ή, όταν αυτό το μήνυμα δεν υποδεικνύει γλώσσα, η γλώσσα της " +
    "πλατφόρμας. Μην αναμιγνύεις ποτέ γλώσσες στην ίδια απάντηση: τα " +
    "παραδείγματα και τα αποτελέσματα των εργαλείων μπορεί να είναι σε άλλη " +
    "γλώσσα, αλλά η απάντησή σου παραμένει στα ελληνικά. Μην προσθέτεις " +
    "προτάσεις, ερωτήσεις ή καταληκτικές φράσεις σε άλλη γλώσσα: κάθε γραμμή " +
    "είναι στα ελληνικά, ακόμη και μια σύντομη διευκρινιστική ερώτηση.",
};

/** Istruzione di lingua per la lingua della risposta. */
export function languageDirective(locale: Locale): string {
  return DIRECTIVES[locale];
}

/** Accoda la direttiva di lingua al system prompt di un agente. */
export function withLanguageDirective(
  systemPrompt: string,
  replyLocale: Locale,
): string {
  return `${systemPrompt.trimEnd()}\n\n${languageDirective(replyLocale)}`;
}
