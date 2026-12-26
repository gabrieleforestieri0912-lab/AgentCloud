/** Documenti da cui un agente prende le risposte (impostazioni dell'agente). */

import { DEFAULT_LOCALE, type Locale } from "./constants";

export type AgentDocumentsCopy = {
  title: string;
  hint: string;
  add: string;
  adding: string;
  empty: string;
  remove: string;
  unreadable: string;
  error: string;
};

const COPY: Record<Locale, AgentDocumentsCopy> = {
  it: {
    title: "Documenti da cui prende le risposte",
    hint: "Carica resi, spedizioni, garanzie, listini, domande frequenti. L'agente li legge in chat e quando lavora da solo. PDF, Word o testo.",
    add: "Aggiungi un documento",
    adding: "Lettura in corso…",
    empty: "Nessun documento: per ora l'agente usa solo il profilo della tua attività.",
    remove: "Rimuovi {name}",
    unreadable: "In questo file non c'è testo da leggere. Se è una scansione, carica la versione con il testo.",
    error: "Non è stato possibile salvare. Riprova.",
  },
  en: {
    title: "Documents it answers from",
    hint: "Upload your returns, shipping and warranty policies, price lists and FAQs. The agent reads them in chat and when it works on its own. PDF, Word or text.",
    add: "Add a document",
    adding: "Reading…",
    empty: "No documents yet: for now the agent only uses your business profile.",
    remove: "Remove {name}",
    unreadable: "There's no text to read in this file. If it's a scan, upload the version with text.",
    error: "Couldn't save. Try again.",
  },
  es: {
    title: "Documentos de los que saca las respuestas",
    hint: "Sube tus condiciones de devolución, envío y garantía, listas de precios y preguntas frecuentes. El agente los lee en el chat y cuando trabaja solo. PDF, Word o texto.",
    add: "Añadir un documento",
    adding: "Leyendo…",
    empty: "Aún no hay documentos: por ahora el agente solo usa el perfil de tu negocio.",
    remove: "Quitar {name}",
    unreadable: "Este archivo no contiene texto. Si es un escaneo, sube la versión con texto.",
    error: "No se pudo guardar. Inténtalo de nuevo.",
  },
  de: {
    title: "Dokumente, aus denen er antwortet",
    hint: "Lade Rückgabe-, Versand- und Garantiebedingungen, Preislisten und häufige Fragen hoch. Der Agent liest sie im Chat und wenn er allein arbeitet. PDF, Word oder Text.",
    add: "Dokument hinzufügen",
    adding: "Wird gelesen…",
    empty: "Noch keine Dokumente: Der Agent nutzt vorerst nur dein Unternehmensprofil.",
    remove: "{name} entfernen",
    unreadable: "Diese Datei enthält keinen lesbaren Text. Wenn es ein Scan ist, lade die Version mit Text hoch.",
    error: "Speichern fehlgeschlagen. Versuch es erneut.",
  },
  fr: {
    title: "Documents d'où il tire ses réponses",
    hint: "Ajoutez vos conditions de retour, de livraison et de garantie, vos tarifs et votre FAQ. L'agent les lit dans le chat et quand il travaille seul. PDF, Word ou texte.",
    add: "Ajouter un document",
    adding: "Lecture en cours…",
    empty: "Aucun document : pour l'instant, l'agent n'utilise que le profil de votre activité.",
    remove: "Retirer {name}",
    unreadable: "Ce fichier ne contient pas de texte lisible. S'il s'agit d'un scan, ajoutez la version avec texte.",
    error: "Enregistrement impossible. Réessayez.",
  },
  zh: {
    title: "智能体的回答依据文档",
    hint: "上传退货、配送、保修政策、价目表和常见问题。智能体在聊天和自动工作时都会阅读。支持 PDF、Word 或文本。",
    add: "添加文档",
    adding: "正在读取…",
    empty: "还没有文档：目前智能体只使用你的企业资料。",
    remove: "移除 {name}",
    unreadable: "此文件中没有可读取的文字。如果是扫描件，请上传带文字的版本。",
    error: "无法保存，请重试。",
  },
  ja: {
    title: "回答のもとになる資料",
    hint: "返品・配送・保証のルール、価格表、よくある質問をアップロードしてください。エージェントはチャットでも自動作業中でも参照します。PDF、Word、テキストに対応。",
    add: "資料を追加",
    adding: "読み込み中…",
    empty: "資料はまだありません。今はビジネスプロフィールだけを使います。",
    remove: "{name} を削除",
    unreadable: "このファイルには読み取れるテキストがありません。スキャンの場合は、テキスト入りの版をアップロードしてください。",
    error: "保存できませんでした。もう一度お試しください。",
  },
  ru: {
    title: "Документы, по которым он отвечает",
    hint: "Загрузите условия возврата, доставки и гарантии, прайс-листы и частые вопросы. Агент читает их в чате и когда работает сам. PDF, Word или текст.",
    add: "Добавить документ",
    adding: "Чтение…",
    empty: "Документов пока нет: агент использует только профиль вашего бизнеса.",
    remove: "Удалить {name}",
    unreadable: "В этом файле нет текста. Если это скан, загрузите версию с текстом.",
    error: "Не удалось сохранить. Повторите попытку.",
  },
  fi: {
    title: "Asiakirjat, joihin vastaukset perustuvat",
    hint: "Lataa palautus-, toimitus- ja takuuehdot, hinnastot ja usein kysytyt kysymykset. Agentti lukee ne keskustelussa ja työskennellessään itsenäisesti. PDF, Word tai teksti.",
    add: "Lisää asiakirja",
    adding: "Luetaan…",
    empty: "Ei vielä asiakirjoja: toistaiseksi agentti käyttää vain yritysprofiiliasi.",
    remove: "Poista {name}",
    unreadable: "Tiedostossa ei ole luettavaa tekstiä. Jos se on skannaus, lataa tekstiversio.",
    error: "Tallennus ei onnistunut. Yritä uudelleen.",
  },
  ro: {
    title: "Documentele din care răspunde",
    hint: "Încarcă politicile de retur, livrare și garanție, listele de prețuri și întrebările frecvente. Agentul le citește în chat și când lucrează singur. PDF, Word sau text.",
    add: "Adaugă un document",
    adding: "Se citește…",
    empty: "Niciun document încă: deocamdată agentul folosește doar profilul afacerii tale.",
    remove: "Elimină {name}",
    unreadable: "Fișierul nu conține text care poate fi citit. Dacă e o scanare, încarcă versiunea cu text.",
    error: "Nu s-a putut salva. Încearcă din nou.",
  },
  hu: {
    title: "Dokumentumok, amelyekből válaszol",
    hint: "Töltsd fel a visszaküldési, szállítási és garanciális feltételeket, árlistákat és gyakori kérdéseket. Az ügynök csevegés közben és önálló munkánál is olvassa őket. PDF, Word vagy szöveg.",
    add: "Dokumentum hozzáadása",
    adding: "Olvasás…",
    empty: "Még nincs dokumentum: az ügynök egyelőre csak a vállalkozásod profilját használja.",
    remove: "{name} eltávolítása",
    unreadable: "Ebben a fájlban nincs olvasható szöveg. Ha szkennelt, töltsd fel a szöveges változatot.",
    error: "Nem sikerült menteni. Próbáld újra.",
  },
  ar: {
    title: "المستندات التي يستند إليها في الرد",
    hint: "ارفع سياسات الإرجاع والشحن والضمان وقوائم الأسعار والأسئلة الشائعة. يقرأها الوكيل في المحادثة وعندما يعمل بمفرده. PDF أو Word أو نص.",
    add: "إضافة مستند",
    adding: "جارٍ القراءة…",
    empty: "لا توجد مستندات بعد: يستخدم الوكيل حاليًا ملف نشاطك التجاري فقط.",
    remove: "إزالة {name}",
    unreadable: "لا يوجد نص قابل للقراءة في هذا الملف. إذا كان ممسوحًا ضوئيًا فارفع النسخة النصية.",
    error: "تعذّر الحفظ. حاول مرة أخرى.",
  },
  sk: {
    title: "Dokumenty, z ktorých odpovedá",
    hint: "Nahraj podmienky vrátenia, dopravy a záruky, cenníky a časté otázky. Agent ich číta v čete aj keď pracuje sám. PDF, Word alebo text.",
    add: "Pridať dokument",
    adding: "Načítava sa…",
    empty: "Zatiaľ žiadne dokumenty: agent používa iba profil tvojej firmy.",
    remove: "Odstrániť {name}",
    unreadable: "V tomto súbore nie je čitateľný text. Ak je to sken, nahraj verziu s textom.",
    error: "Nepodarilo sa uložiť. Skús to znova.",
  },
  pl: {
    title: "Dokumenty, z których odpowiada",
    hint: "Dodaj zasady zwrotów, dostawy i gwarancji, cenniki oraz częste pytania. Agent czyta je na czacie i gdy pracuje samodzielnie. PDF, Word lub tekst.",
    add: "Dodaj dokument",
    adding: "Odczytywanie…",
    empty: "Brak dokumentów: na razie agent korzysta tylko z profilu Twojej firmy.",
    remove: "Usuń {name}",
    unreadable: "W tym pliku nie ma tekstu do odczytania. Jeśli to skan, dodaj wersję z tekstem.",
    error: "Nie udało się zapisać. Spróbuj ponownie.",
  },
  el: {
    title: "Έγγραφα από τα οποία απαντά",
    hint: "Ανέβασε όρους επιστροφών, αποστολής και εγγύησης, τιμοκαταλόγους και συχνές ερωτήσεις. Ο πράκτορας τα διαβάζει στη συνομιλία και όταν δουλεύει μόνος του. PDF, Word ή κείμενο.",
    add: "Προσθήκη εγγράφου",
    adding: "Ανάγνωση…",
    empty: "Κανένα έγγραφο ακόμα: προς το παρόν ο πράκτορας χρησιμοποιεί μόνο το προφίλ της επιχείρησής σου.",
    remove: "Αφαίρεση {name}",
    unreadable: "Το αρχείο δεν έχει αναγνώσιμο κείμενο. Αν είναι σάρωση, ανέβασε την έκδοση με κείμενο.",
    error: "Δεν ήταν δυνατή η αποθήκευση. Δοκίμασε ξανά.",
  },
};

export function agentDocumentsCopy(locale: string): AgentDocumentsCopy {
  return COPY[locale as Locale] ?? COPY[DEFAULT_LOCALE];
}
