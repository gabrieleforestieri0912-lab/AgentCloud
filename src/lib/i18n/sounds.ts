/** Testi delle impostazioni dei suoni, nelle 15 lingue. */
import type { Locale } from "./constants";

const KEYS = ["title", "desc", "volume", "done", "doneDesc", "artifact", "artifactDesc", "notification", "notificationDesc", "listen"] as const;
export type SoundsCopy = Record<(typeof KEYS)[number], string>;

const COPY: Record<Locale, string[]> = {
  it: ["Suoni", "Piccoli suoni quando un agente ha finito o ha bisogno di te.", "Volume", "Lavoro finito", "Quando un agente completa un lavoro", "Artefatto pronto", "Quando un documento, un design o un altro file è pronto", "Notifiche", "Nuove notifiche, domande e richieste di approvazione", "Ascolta"],
  en: ["Sounds", "Small sounds when an agent finishes or needs you.", "Volume", "Work finished", "When an agent completes a task", "Artifact ready", "When a document, design or other file is ready", "Notifications", "New notifications, questions and approval requests", "Listen"],
  es: ["Sonidos", "Pequeños sonidos cuando un agente termina o te necesita.", "Volumen", "Trabajo terminado", "Cuando un agente completa una tarea", "Artefacto listo", "Cuando un documento, un diseño u otro archivo está listo", "Notificaciones", "Nuevas notificaciones, preguntas y solicitudes de aprobación", "Escuchar"],
  de: ["Töne", "Kleine Töne, wenn ein Agent fertig ist oder dich braucht.", "Lautstärke", "Arbeit fertig", "Wenn ein Agent eine Aufgabe abschließt", "Artefakt bereit", "Wenn ein Dokument, Design oder eine andere Datei bereit ist", "Benachrichtigungen", "Neue Benachrichtigungen, Fragen und Freigaben", "Anhören"],
  fr: ["Sons", "De petits sons quand un agent a terminé ou a besoin de vous.", "Volume", "Travail terminé", "Quand un agent termine une tâche", "Artefact prêt", "Quand un document, un design ou un autre fichier est prêt", "Notifications", "Nouvelles notifications, questions et demandes d'approbation", "Écouter"],
  zh: ["声音", "智能体完成工作或需要你时的轻柔提示音。", "音量", "工作完成", "智能体完成任务时", "作品已就绪", "文档、设计或其他文件就绪时", "通知", "新通知、提问和审批请求", "试听"],
  ja: ["サウンド", "エージェントの作業が終わったときや、あなたの対応が必要なときの小さな音です。", "音量", "作業の完了", "エージェントがタスクを終えたとき", "アーティファクトの完成", "ドキュメントやデザインなどのファイルができたとき", "通知", "新しい通知、質問、承認の依頼", "試聴"],
  ru: ["Звуки", "Тихие звуки, когда агент закончил или ждёт вас.", "Громкость", "Работа завершена", "Когда агент выполнил задачу", "Артефакт готов", "Когда готов документ, дизайн или другой файл", "Уведомления", "Новые уведомления, вопросы и запросы на одобрение", "Прослушать"],
  fi: ["Äänet", "Pieniä ääniä, kun agentti on valmis tai tarvitsee sinua.", "Äänenvoimakkuus", "Työ valmis", "Kun agentti saa tehtävän valmiiksi", "Artefakti valmis", "Kun asiakirja, design tai muu tiedosto on valmis", "Ilmoitukset", "Uudet ilmoitukset, kysymykset ja hyväksyntäpyynnöt", "Kuuntele"],
  ro: ["Sunete", "Sunete discrete când un agent a terminat sau are nevoie de tine.", "Volum", "Lucru terminat", "Când un agent încheie o sarcină", "Artefact gata", "Când un document, un design sau alt fișier este gata", "Notificări", "Notificări noi, întrebări și cereri de aprobare", "Ascultă"],
  hu: ["Hangok", "Halk hangok, amikor egy ügynök végzett, vagy szüksége van rád.", "Hangerő", "Munka kész", "Amikor egy ügynök befejez egy feladatot", "Artefaktum kész", "Amikor elkészült egy dokumentum, terv vagy más fájl", "Értesítések", "Új értesítések, kérdések és jóváhagyási kérések", "Meghallgatás"],
  ar: ["الأصوات", "أصوات خفيفة عندما ينتهي الوكيل أو يحتاج إليك.", "مستوى الصوت", "اكتمل العمل", "عندما يكمل الوكيل مهمة", "العمل جاهز", "عندما يصبح مستند أو تصميم أو ملف آخر جاهزًا", "الإشعارات", "الإشعارات الجديدة والأسئلة وطلبات الموافقة", "استماع"],
  sk: ["Zvuky", "Jemné zvuky, keď agent skončí alebo ťa potrebuje.", "Hlasitosť", "Práca hotová", "Keď agent dokončí úlohu", "Artefakt pripravený", "Keď je pripravený dokument, dizajn alebo iný súbor", "Upozornenia", "Nové upozornenia, otázky a žiadosti o schválenie", "Vypočuť"],
  pl: ["Dźwięki", "Ciche dźwięki, gdy agent skończy albo cię potrzebuje.", "Głośność", "Praca skończona", "Gdy agent ukończy zadanie", "Artefakt gotowy", "Gdy dokument, projekt lub inny plik jest gotowy", "Powiadomienia", "Nowe powiadomienia, pytania i prośby o zatwierdzenie", "Posłuchaj"],
  el: ["Ήχοι", "Διακριτικοί ήχοι όταν ένας πράκτορας τελειώνει ή σε χρειάζεται.", "Ένταση", "Η εργασία τελείωσε", "Όταν ένας πράκτορας ολοκληρώνει μια εργασία", "Το τέχνημα είναι έτοιμο", "Όταν ένα έγγραφο, σχέδιο ή άλλο αρχείο είναι έτοιμο", "Ειδοποιήσεις", "Νέες ειδοποιήσεις, ερωτήσεις και αιτήματα έγκρισης", "Ακρόαση"],
};

export function soundsCopy(locale: string): SoundsCopy {
  const list = COPY[locale as Locale] ?? COPY.en;
  return Object.fromEntries(KEYS.map((key, i) => [key, list[i]])) as SoundsCopy;
}
