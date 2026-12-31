import { fillLocales } from "@/lib/i18n/fallback";
import type { DesktopInspectLabels } from "@/types/desktop";

/** "Seleziona e annota": pulsante del browser (`open`) e barra disegnata nella pagina. */
export const PAGE_PICK_COPY = fillLocales<{ open: string } & DesktopInspectLabels>({
  it: { open: "Seleziona e annota", select: "Seleziona un elemento (tieni premuto Alt per misurare)", pencil: "Matita", rect: "Rettangolo", text: "Testo", clear: "Cancella tutto", cancel: "Chiudi", send: "Aggiungi alla chat" },
  en: { open: "Select and annotate", select: "Select an element (hold Alt to measure)", pencil: "Pencil", rect: "Rectangle", text: "Text", clear: "Clear all", cancel: "Close", send: "Add to chat" },
  es: { open: "Seleccionar y anotar", select: "Selecciona un elemento (mantén pulsado Alt para medir)", pencil: "Lápiz", rect: "Rectángulo", text: "Texto", clear: "Borrar todo", cancel: "Cerrar", send: "Añadir al chat" },
  fr: { open: "Sélectionner et annoter", select: "Sélectionnez un élément (maintenez Alt pour mesurer)", pencil: "Crayon", rect: "Rectangle", text: "Texte", clear: "Tout effacer", cancel: "Fermer", send: "Ajouter au chat" },
  de: { open: "Auswählen und markieren", select: "Element auswählen (Alt gedrückt halten zum Messen)", pencil: "Stift", rect: "Rechteck", text: "Text", clear: "Alles löschen", cancel: "Schließen", send: "Zum Chat hinzufügen" },
  zh: { open: "选择并标注", select: "选择元素（按住 Alt 测量）", pencil: "铅笔", rect: "矩形", text: "文字", clear: "全部清除", cancel: "关闭", send: "添加到聊天" },
  ja: { open: "選択して注釈", select: "要素を選択（Alt を押している間は計測）", pencil: "鉛筆", rect: "四角形", text: "テキスト", clear: "すべて消去", cancel: "閉じる", send: "チャットに追加" },
  ru: { open: "Выбрать и отметить", select: "Выберите элемент (удерживайте Alt для измерения)", pencil: "Карандаш", rect: "Прямоугольник", text: "Текст", clear: "Очистить всё", cancel: "Закрыть", send: "Добавить в чат" },
  fi: { open: "Valitse ja merkitse", select: "Valitse elementti (mittaa pitämällä Alt painettuna)", pencil: "Kynä", rect: "Suorakulmio", text: "Teksti", clear: "Tyhjennä kaikki", cancel: "Sulje", send: "Lisää keskusteluun" },
  ro: { open: "Selectează și adnotează", select: "Selectează un element (ține apăsat Alt pentru a măsura)", pencil: "Creion", rect: "Dreptunghi", text: "Text", clear: "Șterge tot", cancel: "Închide", send: "Adaugă în chat" },
  hu: { open: "Kijelölés és megjegyzés", select: "Jelölj ki egy elemet (méréshez tartsd lenyomva az Alt billentyűt)", pencil: "Ceruza", rect: "Téglalap", text: "Szöveg", clear: "Összes törlése", cancel: "Bezárás", send: "Hozzáadás a csevegéshez" },
  ar: { open: "تحديد وتعليق", select: "حدّد عنصرًا (اضغط باستمرار على Alt للقياس)", pencil: "قلم", rect: "مستطيل", text: "نص", clear: "مسح الكل", cancel: "إغلاق", send: "إضافة إلى المحادثة" },
  sk: { open: "Vybrať a označiť", select: "Vyberte prvok (podržaním Alt meriate)", pencil: "Ceruzka", rect: "Obdĺžnik", text: "Text", clear: "Vymazať všetko", cancel: "Zavrieť", send: "Pridať do chatu" },
  pl: { open: "Zaznacz i opisz", select: "Zaznacz element (przytrzymaj Alt, aby zmierzyć)", pencil: "Ołówek", rect: "Prostokąt", text: "Tekst", clear: "Wyczyść wszystko", cancel: "Zamknij", send: "Dodaj do czatu" },
  el: { open: "Επιλογή και σχολιασμός", select: "Επίλεξε ένα στοιχείο (κράτα πατημένο το Alt για μέτρηση)", pencil: "Μολύβι", rect: "Ορθογώνιο", text: "Κείμενο", clear: "Καθαρισμός όλων", cancel: "Κλείσιμο", send: "Προσθήκη στη συνομιλία" },
});
