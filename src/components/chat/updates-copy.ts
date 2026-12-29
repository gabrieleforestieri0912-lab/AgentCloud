import { fillLocales } from "@/lib/i18n/fallback";

/** Aggiornamento del programma desktop e popup delle novità, nell'header della chat. */
export const UPDATES_COPY = fillLocales<{
  update: string;
  updateTitle: string;
  downloading: string;
  restarting: string;
  failed: string;
  allNews: string;
}>({
  it: { update: "Aggiorna il programma", updateTitle: "Installa la versione {version} e riavvia", downloading: "Scarico… {percent}%", restarting: "Riavvio…", failed: "Riprova ad aggiornare", allNews: "Vedi tutte le novità" },
  en: { update: "Update the app", updateTitle: "Install version {version} and restart", downloading: "Downloading… {percent}%", restarting: "Restarting…", failed: "Try the update again", allNews: "See all updates" },
  es: { update: "Actualizar el programa", updateTitle: "Instalar la versión {version} y reiniciar", downloading: "Descargando… {percent}%", restarting: "Reiniciando…", failed: "Reintentar la actualización", allNews: "Ver todas las novedades" },
  fr: { update: "Mettre à jour l'application", updateTitle: "Installer la version {version} et redémarrer", downloading: "Téléchargement… {percent} %", restarting: "Redémarrage…", failed: "Réessayer la mise à jour", allNews: "Voir toutes les nouveautés" },
  de: { update: "App aktualisieren", updateTitle: "Version {version} installieren und neu starten", downloading: "Wird geladen… {percent} %", restarting: "Neustart…", failed: "Update erneut versuchen", allNews: "Alle Neuigkeiten ansehen" },
  zh: { update: "更新应用", updateTitle: "安装 {version} 版并重启", downloading: "正在下载… {percent}%", restarting: "正在重启…", failed: "重试更新", allNews: "查看所有更新" },
  ja: { update: "アプリを更新", updateTitle: "バージョン {version} をインストールして再起動", downloading: "ダウンロード中… {percent}%", restarting: "再起動中…", failed: "更新を再試行", allNews: "すべての新着情報を見る" },
  ru: { update: "Обновить приложение", updateTitle: "Установить версию {version} и перезапустить", downloading: "Загрузка… {percent}%", restarting: "Перезапуск…", failed: "Повторить обновление", allNews: "Все новости" },
  fi: { update: "Päivitä sovellus", updateTitle: "Asenna versio {version} ja käynnistä uudelleen", downloading: "Ladataan… {percent} %", restarting: "Käynnistetään uudelleen…", failed: "Yritä päivitystä uudelleen", allNews: "Näytä kaikki uutuudet" },
  ro: { update: "Actualizează aplicația", updateTitle: "Instalează versiunea {version} și repornește", downloading: "Se descarcă… {percent}%", restarting: "Se repornește…", failed: "Reîncearcă actualizarea", allNews: "Vezi toate noutățile" },
  hu: { update: "Alkalmazás frissítése", updateTitle: "A(z) {version} verzió telepítése és újraindítás", downloading: "Letöltés… {percent}%", restarting: "Újraindítás…", failed: "Frissítés újra", allNews: "Összes újdonság" },
  ar: { update: "تحديث التطبيق", updateTitle: "تثبيت الإصدار {version} وإعادة التشغيل", downloading: "جارٍ التنزيل… {percent}%", restarting: "جارٍ إعادة التشغيل…", failed: "أعد محاولة التحديث", allNews: "عرض كل الجديد" },
  sk: { update: "Aktualizovať aplikáciu", updateTitle: "Nainštalovať verziu {version} a reštartovať", downloading: "Sťahuje sa… {percent} %", restarting: "Reštartuje sa…", failed: "Skúsiť aktualizáciu znova", allNews: "Zobraziť všetky novinky" },
  pl: { update: "Zaktualizuj aplikację", updateTitle: "Zainstaluj wersję {version} i uruchom ponownie", downloading: "Pobieranie… {percent}%", restarting: "Ponowne uruchamianie…", failed: "Ponów aktualizację", allNews: "Zobacz wszystkie nowości" },
  el: { update: "Ενημέρωση εφαρμογής", updateTitle: "Εγκατάσταση της έκδοσης {version} και επανεκκίνηση", downloading: "Λήψη… {percent}%", restarting: "Επανεκκίνηση…", failed: "Δοκίμασε ξανά την ενημέρωση", allNews: "Δες όλα τα νέα" },
});
