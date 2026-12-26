"use client";

/**
 * Interruttore "Controlla la casella ogni 5 minuti" del Support Agent.
 * Il lavoro vero è nel worker (src/lib/agents/background/inbox-watch.ts):
 * qui si legge e si cambia solo lo stato.
 */

import Link from "next/link";
import { useEffect, useState } from "react";
import { Inbox } from "@/components/icons";
import { useLanguage } from "@/components/LanguageProvider";

type State = { enabled: boolean; lastCheckedAt: string | null; gmailConnected?: boolean };

const COPY = {
  it: {
    title: "Controllo della casella ogni 5 minuti",
    hint: "Ogni 5 minuti il Support Agent guarda le nuove email nella scheda Principale di Gmail e prepara una risposta per quelle dei clienti. Ogni risposta ti aspetta in Approvazioni: parte solo quando la approvi. Le email già arrivate prima dell'attivazione non vengono toccate.",
    on: "Attivo",
    off: "Spento",
    turnOn: "Attiva",
    turnOff: "Disattiva",
    lastCheck: "Ultimo controllo: {when}",
    noGmail: "Collega Gmail per attivarlo.",
    connect: "Collega Gmail",
    error: "Non è stato possibile salvare. Riprova.",
  },
  en: {
    title: "Check the inbox every 5 minutes",
    hint: "Every 5 minutes the Support Agent looks at new emails in Gmail's Primary tab and prepares a reply for customer emails. Each reply waits for you in Approvals and is sent only when you approve it. Emails that arrived before you turned this on are left alone.",
    on: "On",
    off: "Off",
    turnOn: "Turn on",
    turnOff: "Turn off",
    lastCheck: "Last check: {when}",
    noGmail: "Connect Gmail to turn this on.",
    connect: "Connect Gmail",
    error: "Couldn't save. Try again.",
  },
  es: {
    title: "Revisar la bandeja cada 5 minutos",
    hint: "Cada 5 minutos el Support Agent mira los emails nuevos en la pestaña Principal de Gmail y prepara una respuesta para los de clientes. Cada respuesta te espera en Aprobaciones y solo se envía cuando la apruebas. Los emails anteriores a la activación no se tocan.",
    on: "Activo",
    off: "Apagado",
    turnOn: "Activar",
    turnOff: "Desactivar",
    lastCheck: "Última revisión: {when}",
    noGmail: "Conecta Gmail para activarlo.",
    connect: "Conectar Gmail",
    error: "No se pudo guardar. Inténtalo de nuevo.",
  },
  de: {
    title: "Posteingang alle 5 Minuten prüfen",
    hint: "Alle 5 Minuten sieht der Support Agent neue E-Mails im Gmail-Tab „Allgemein“ an und bereitet Antworten auf Kunden-E-Mails vor. Jede Antwort wartet unter Freigaben und wird erst gesendet, wenn du sie freigibst. E-Mails von vor der Aktivierung bleiben unberührt.",
    on: "Aktiv",
    off: "Aus",
    turnOn: "Aktivieren",
    turnOff: "Deaktivieren",
    lastCheck: "Letzte Prüfung: {when}",
    noGmail: "Verbinde Gmail, um es zu aktivieren.",
    connect: "Gmail verbinden",
    error: "Speichern fehlgeschlagen. Versuch es erneut.",
  },
  fr: {
    title: "Vérifier la boîte toutes les 5 minutes",
    hint: "Toutes les 5 minutes, le Support Agent regarde les nouveaux e-mails de l'onglet Principal de Gmail et prépare une réponse pour ceux des clients. Chaque réponse vous attend dans Approbations et n'est envoyée qu'après votre accord. Les e-mails arrivés avant l'activation ne sont pas traités.",
    on: "Activé",
    off: "Désactivé",
    turnOn: "Activer",
    turnOff: "Désactiver",
    lastCheck: "Dernière vérification : {when}",
    noGmail: "Connectez Gmail pour l'activer.",
    connect: "Connecter Gmail",
    error: "Enregistrement impossible. Réessayez.",
  },
  zh: {
    title: "每 5 分钟检查一次收件箱",
    hint: "Support Agent 每 5 分钟查看一次 Gmail“主要”标签页中的新邮件，并为客户邮件准备回复。每封回复都会在“审批”中等你确认，只有你批准后才会发送。开启之前收到的邮件不会被处理。",
    on: "已开启",
    off: "已关闭",
    turnOn: "开启",
    turnOff: "关闭",
    lastCheck: "上次检查：{when}",
    noGmail: "连接 Gmail 后即可开启。",
    connect: "连接 Gmail",
    error: "无法保存，请重试。",
  },
  ja: {
    title: "受信トレイを 5 分ごとに確認",
    hint: "Support Agent が 5 分ごとに Gmail の「メイン」タブの新着メールを確認し、お客様からのメールへの返信を用意します。返信はすべて「承認」であなたの確認を待ち、承認するまで送信されません。オンにする前に届いたメールには何もしません。",
    on: "オン",
    off: "オフ",
    turnOn: "オンにする",
    turnOff: "オフにする",
    lastCheck: "最終確認：{when}",
    noGmail: "オンにするには Gmail を接続してください。",
    connect: "Gmail を接続",
    error: "保存できませんでした。もう一度お試しください。",
  },
  ru: {
    title: "Проверка почты каждые 5 минут",
    hint: "Каждые 5 минут Support Agent просматривает новые письма на вкладке «Несортированные» в Gmail и готовит ответы на письма клиентов. Каждый ответ ждёт вас в разделе «Одобрения» и отправляется только после вашего одобрения. Письма, полученные до включения, не затрагиваются.",
    on: "Включено",
    off: "Выключено",
    turnOn: "Включить",
    turnOff: "Выключить",
    lastCheck: "Последняя проверка: {when}",
    noGmail: "Подключите Gmail, чтобы включить проверку.",
    connect: "Подключить Gmail",
    error: "Не удалось сохранить. Повторите попытку.",
  },
  fi: {
    title: "Tarkista postilaatikko 5 minuutin välein",
    hint: "Support Agent katsoo 5 minuutin välein Gmailin Ensisijainen-välilehden uudet sähköpostit ja valmistelee vastaukset asiakkaiden viesteihin. Jokainen vastaus odottaa sinua Hyväksynnät-osiossa ja lähtee vasta, kun hyväksyt sen. Ennen käyttöönottoa saapuneisiin viesteihin ei kosketa.",
    on: "Päällä",
    off: "Pois päältä",
    turnOn: "Ota käyttöön",
    turnOff: "Poista käytöstä",
    lastCheck: "Viimeisin tarkistus: {when}",
    noGmail: "Yhdistä Gmail, niin voit ottaa tämän käyttöön.",
    connect: "Yhdistä Gmail",
    error: "Tallennus ei onnistunut. Yritä uudelleen.",
  },
  ro: {
    title: "Verifică inboxul la fiecare 5 minute",
    hint: "La fiecare 5 minute, Support Agent se uită la e-mailurile noi din fila Principal din Gmail și pregătește câte un răspuns pentru cele de la clienți. Fiecare răspuns te așteaptă în Aprobări și se trimite doar după ce îl aprobi. E-mailurile primite înainte de activare rămân neatinse.",
    on: "Activat",
    off: "Dezactivat",
    turnOn: "Activează",
    turnOff: "Dezactivează",
    lastCheck: "Ultima verificare: {when}",
    noGmail: "Conectează Gmail ca să activezi verificarea.",
    connect: "Conectează Gmail",
    error: "Nu s-a putut salva. Încearcă din nou.",
  },
  hu: {
    title: "Postafiók ellenőrzése 5 percenként",
    hint: "A Support Agent 5 percenként megnézi az új e-maileket a Gmail Elsődleges lapján, és választ készít az ügyfelek leveleire. Minden válasz a Jóváhagyások között vár rád, és csak akkor megy ki, ha jóváhagyod. A bekapcsolás előtt érkezett e-mailekhez nem nyúl.",
    on: "Bekapcsolva",
    off: "Kikapcsolva",
    turnOn: "Bekapcsolás",
    turnOff: "Kikapcsolás",
    lastCheck: "Utolsó ellenőrzés: {when}",
    noGmail: "A bekapcsoláshoz csatlakoztasd a Gmailt.",
    connect: "Gmail csatlakoztatása",
    error: "Nem sikerült menteni. Próbáld újra.",
  },
  ar: {
    title: "فحص البريد الوارد كل 5 دقائق",
    hint: "كل 5 دقائق يطّلع Support Agent على الرسائل الجديدة في علامة التبويب «الأساسية» في Gmail ويُعدّ رداً على رسائل العملاء. ينتظرك كل رد في «الموافقات» ولا يُرسل إلا بعد موافقتك. أما الرسائل التي وصلت قبل التفعيل فتبقى كما هي.",
    on: "مفعّل",
    off: "متوقف",
    turnOn: "تفعيل",
    turnOff: "إيقاف",
    lastCheck: "آخر فحص: {when}",
    noGmail: "اربط Gmail لتفعيل الفحص.",
    connect: "ربط Gmail",
    error: "تعذّر الحفظ. حاول مرة أخرى.",
  },
  sk: {
    title: "Kontrola schránky každých 5 minút",
    hint: "Support Agent každých 5 minút pozrie nové e-maily na karte Primárne v Gmaile a pripraví odpovede na e-maily od zákazníkov. Každá odpoveď na teba čaká v časti Schválenia a odošle sa, až keď ju schváliš. E-maily, ktoré prišli pred zapnutím, ostanú nedotknuté.",
    on: "Zapnuté",
    off: "Vypnuté",
    turnOn: "Zapnúť",
    turnOff: "Vypnúť",
    lastCheck: "Posledná kontrola: {when}",
    noGmail: "Ak to chceš zapnúť, pripoj Gmail.",
    connect: "Pripojiť Gmail",
    error: "Nepodarilo sa uložiť. Skús to znova.",
  },
  pl: {
    title: "Sprawdzanie skrzynki co 5 minut",
    hint: "Co 5 minut Support Agent przegląda nowe e-maile na karcie Główne w Gmailu i przygotowuje odpowiedzi na wiadomości od klientów. Każda odpowiedź czeka na Ciebie w sekcji Zatwierdzenia i zostaje wysłana dopiero, gdy ją zatwierdzisz. E-maile sprzed włączenia pozostają nietknięte.",
    on: "Włączone",
    off: "Wyłączone",
    turnOn: "Włącz",
    turnOff: "Wyłącz",
    lastCheck: "Ostatnie sprawdzenie: {when}",
    noGmail: "Połącz Gmail, aby to włączyć.",
    connect: "Połącz Gmail",
    error: "Nie udało się zapisać. Spróbuj ponownie.",
  },
  el: {
    title: "Έλεγχος εισερχομένων κάθε 5 λεπτά",
    hint: "Κάθε 5 λεπτά ο Support Agent κοιτάζει τα νέα email στην καρτέλα «Κύρια» του Gmail και ετοιμάζει απαντήσεις για τα email των πελατών. Κάθε απάντηση σε περιμένει στις Εγκρίσεις και στέλνεται μόνο όταν την εγκρίνεις. Τα email που ήρθαν πριν από την ενεργοποίηση μένουν ως έχουν.",
    on: "Ενεργό",
    off: "Ανενεργό",
    turnOn: "Ενεργοποίηση",
    turnOff: "Απενεργοποίηση",
    lastCheck: "Τελευταίος έλεγχος: {when}",
    noGmail: "Σύνδεσε το Gmail για να το ενεργοποιήσεις.",
    connect: "Σύνδεση Gmail",
    error: "Δεν ήταν δυνατή η αποθήκευση. Δοκίμασε ξανά.",
  },
} as const;

export default function SupportInboxWatchCard() {
  const { locale } = useLanguage();
  const copy = COPY[(locale as keyof typeof COPY) in COPY ? (locale as keyof typeof COPY) : "en"];
  const [state, setState] = useState<State | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/agents/support-inbox", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: State | null) => alive && d && setState(d))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  async function toggle() {
    if (!state) return;
    setBusy(true);
    setError(false);
    try {
      const res = await fetch("/api/agents/support-inbox", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !state.enabled }),
      });
      if (res.status === 409) setState({ ...state, gmailConnected: false });
      else if (!res.ok) setError(true);
      else setState({ ...state, ...((await res.json()) as State) });
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  if (!state) return <div className="h-32 animate-pulse rounded-2xl surface-tint-hair" />;
  const when = state.lastCheckedAt ? new Date(state.lastCheckedAt).toLocaleString(locale) : null;

  return (
    <section className="rounded-2xl border border-line surface-glass-60 p-5 sm:p-6" aria-labelledby="inbox-watch-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 id="inbox-watch-title" className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
          <Inbox size={16} className="text-brand-400" /> {copy.title}
        </h2>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${state.enabled ? "bg-emerald-500/15 text-emerald-400" : "surface-tint-hair text-[var(--ink-muted)]"}`}
        >
          {state.enabled ? copy.on : copy.off}
        </span>
      </div>
      <p className="mt-1 text-sm text-[var(--ink-muted)]">{copy.hint}</p>
      {state.enabled && when && <p className="mt-2 text-xs text-[var(--ink-faint)]">{copy.lastCheck.replace("{when}", when)}</p>}
      {state.gmailConnected === false && !state.enabled ? (
        <p className="mt-4 text-sm text-amber-300">
          {copy.noGmail}{" "}
          <Link href="/dashboard/connections" className="font-semibold underline underline-offset-2">
            {copy.connect}
          </Link>
        </p>
      ) : (
        <button
          type="button"
          onClick={() => void toggle()}
          disabled={busy}
          className="mt-4 rounded-full border border-line px-4 py-1.5 text-sm font-bold text-[var(--ink)] transition-colors hover:surface-tint-soft-hover disabled:opacity-50"
        >
          {state.enabled ? copy.turnOff : copy.turnOn}
        </button>
      )}
      {error && <p className="mt-2 text-sm text-red-400">{copy.error}</p>}
    </section>
  );
}
