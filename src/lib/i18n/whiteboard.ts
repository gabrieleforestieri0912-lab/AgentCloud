/** Testi della lavagna (artefatto `board`), nelle 15 lingue. */
import type { Locale } from "./constants";

const KEYS = ["name", "note", "box", "circle", "text", "connect", "connectHint", "color", "remove", "fit", "save", "help"] as const;
export type WhiteboardCopy = Record<(typeof KEYS)[number], string>;

const COPY: Record<Locale, string[]> = {
  it: ["Lavagna", "Foglietto", "Riquadro", "Cerchio", "Testo", "Collega", "Scegli l'elemento a cui collegarlo", "Colore", "Elimina", "Mostra tutto", "Salva", "Trascina per spostare, doppio clic per scrivere"],
  en: ["Whiteboard", "Note", "Box", "Circle", "Text", "Connect", "Pick the item to connect it to", "Color", "Delete", "Show all", "Save", "Drag to move, double-click to write"],
  es: ["Pizarra", "Nota", "Recuadro", "Círculo", "Texto", "Conectar", "Elige el elemento con el que conectarlo", "Color", "Eliminar", "Mostrar todo", "Guardar", "Arrastra para mover, doble clic para escribir"],
  de: ["Whiteboard", "Notiz", "Kasten", "Kreis", "Text", "Verbinden", "Wähle das Element zum Verbinden", "Farbe", "Löschen", "Alles zeigen", "Speichern", "Ziehen zum Verschieben, Doppelklick zum Schreiben"],
  fr: ["Tableau blanc", "Note", "Cadre", "Cercle", "Texte", "Relier", "Choisissez l'élément à relier", "Couleur", "Supprimer", "Tout afficher", "Enregistrer", "Glissez pour déplacer, double-cliquez pour écrire"],
  zh: ["白板", "便签", "方框", "圆形", "文字", "连接", "选择要连接的元素", "颜色", "删除", "显示全部", "保存", "拖动可移动，双击可编辑文字"],
  ja: ["ホワイトボード", "付箋", "四角", "円", "テキスト", "つなぐ", "つなぐ先の要素を選んでください", "色", "削除", "全体を表示", "保存", "ドラッグで移動、ダブルクリックで入力"],
  ru: ["Доска", "Стикер", "Блок", "Круг", "Текст", "Соединить", "Выберите элемент для соединения", "Цвет", "Удалить", "Показать всё", "Сохранить", "Перетащите, чтобы переместить; дважды щёлкните, чтобы писать"],
  fi: ["Taulu", "Lappu", "Laatikko", "Ympyrä", "Teksti", "Yhdistä", "Valitse kohde, johon yhdistetään", "Väri", "Poista", "Näytä kaikki", "Tallenna", "Siirrä vetämällä, kirjoita kaksoisnapsauttamalla"],
  ro: ["Tablă", "Bilețel", "Casetă", "Cerc", "Text", "Conectează", "Alege elementul de conectat", "Culoare", "Șterge", "Arată tot", "Salvează", "Trage pentru a muta, dublu clic pentru a scrie"],
  hu: ["Tábla", "Cetli", "Doboz", "Kör", "Szöveg", "Összekötés", "Válaszd ki, mivel kösse össze", "Szín", "Törlés", "Minden látszik", "Mentés", "Húzással mozgatod, dupla kattintással írsz"],
  ar: ["لوحة", "ملاحظة", "مربع", "دائرة", "نص", "ربط", "اختر العنصر المراد الربط به", "اللون", "حذف", "عرض الكل", "حفظ", "اسحب للتحريك، وانقر مرتين للكتابة"],
  sk: ["Tabuľa", "Lístok", "Rámček", "Kruh", "Text", "Prepojiť", "Vyberte prvok na prepojenie", "Farba", "Odstrániť", "Zobraziť všetko", "Uložiť", "Potiahnutím presuniete, dvojklikom píšete"],
  pl: ["Tablica", "Karteczka", "Ramka", "Koło", "Tekst", "Połącz", "Wybierz element do połączenia", "Kolor", "Usuń", "Pokaż wszystko", "Zapisz", "Przeciągnij, aby przesunąć; kliknij dwa razy, aby pisać"],
  el: ["Πίνακας", "Σημείωμα", "Πλαίσιο", "Κύκλος", "Κείμενο", "Σύνδεση", "Διάλεξε το στοιχείο για σύνδεση", "Χρώμα", "Διαγραφή", "Εμφάνιση όλων", "Αποθήκευση", "Σύρε για μετακίνηση, διπλό κλικ για γράψιμο"],
};

export function whiteboardCopy(locale: string): WhiteboardCopy {
  const list = COPY[locale as Locale] ?? COPY.en;
  return Object.fromEntries(KEYS.map((key, i) => [key, list[i]])) as WhiteboardCopy;
}
