import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isValidConnectRequest } from "@/lib/connect-resumari";
import { getLocale } from "@/lib/i18n/locale";
import { getSessionUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Resumari · AgentCloud", robots: { index: false } };

// Solo italiano e inglese: sono le due lingue di Resumari, da cui si arriva qui.
const COPY = {
  it: {
    title: "Collegare Resumari ad AgentCloud?",
    account: "Account",
    points: [
      "Da Resumari potrai passare un testo ai tuoi agenti e ricevere lì la risposta.",
      "Ogni richiesta usa il piano o i crediti di questo account.",
      "Gli agenti possono leggere dalle app che hai collegato. Le azioni che richiedono la tua conferma non partono da Resumari.",
      "Puoi scollegarlo quando vuoi dalle chiavi API del tuo account o dalle impostazioni di Resumari.",
    ],
    warning: "Se non hai avviato tu il collegamento, scegli Annulla.",
    allow: "Collega",
    deny: "Annulla",
    invalid: "Questo link non è valido. Torna su Resumari e avvia di nuovo il collegamento.",
  },
  en: {
    title: "Connect Resumari to AgentCloud?",
    account: "Account",
    points: [
      "From Resumari you can hand a text to your agents and get the answer there.",
      "Every request uses this account's plan or credits.",
      "Agents can read from the apps you connected. Actions that need your confirmation do not run from Resumari.",
      "You can disconnect it at any time from your account's API keys or from Resumari's settings.",
    ],
    warning: "If you did not start this connection, choose Cancel.",
    allow: "Connect",
    deny: "Cancel",
    invalid: "This link is not valid. Go back to Resumari and start the connection again.",
  },
};

export default async function ConnectResumariPage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string; code_challenge?: string }>;
}) {
  const { state, code_challenge: challenge } = await searchParams;
  const copy = (await getLocale()) === "it" ? COPY.it : COPY.en;
  const valid = isValidConnectRequest(state, challenge);
  const user = valid ? await getSessionUser() : null;
  if (valid && !user) {
    const next = `/connect/resumari?${new URLSearchParams({ state: state!, code_challenge: challenge! })}`;
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#0A0A0F] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-line bg-[#13131A] p-8">
        {user ? (
          <>
            <h1 className="text-xl font-bold text-[var(--ink)]">{copy.title}</h1>
            <p className="mt-2 break-words text-sm text-[#9CA3AF]">
              {copy.account}: <strong className="text-[var(--ink)]">{user.email}</strong>
            </p>
            <ul className="mt-5 list-disc space-y-2 ps-5 text-sm leading-6 text-[#9CA3AF]">
              {copy.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-[#9CA3AF]">{copy.warning}</p>
            <form method="post" action="/api/connect/authorize" className="mt-6 flex gap-3">
              <input type="hidden" name="state" value={state} />
              <input type="hidden" name="code_challenge" value={challenge} />
              <button
                name="decision"
                value="deny"
                className="flex-1 rounded-xl border border-line px-5 py-3 text-sm font-bold text-[var(--ink)] hover:bg-white/5"
              >
                {copy.deny}
              </button>
              <button
                name="decision"
                value="allow"
                className="flex-1 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-[var(--ink)] hover:bg-brand-600"
              >
                {copy.allow}
              </button>
            </form>
          </>
        ) : (
          <p className="text-sm text-[#9CA3AF]">{copy.invalid}</p>
        )}
      </div>
    </main>
  );
}
