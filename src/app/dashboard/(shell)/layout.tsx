import { DashboardShellFrame } from "@/components/DashboardShell";
import { getSessionUser } from "@/lib/supabase/server";
import { accountIdentityFromUser } from "@/lib/account-identity";

/**
 * Cornice condivisa delle pagine della dashboard (sidebar e header).
 *
 * Sta nel layout, non in ogni pagina: navigando tra le sezioni resta
 * montata e si aggiorna solo il contenuto, che intanto mostra lo scheletro
 * di `loading.tsx`. L'utente arriva dall'header impostato dal proxy, quindi
 * qui non c'è un secondo giro verso Supabase Auth.
 */
export default async function DashboardShellLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  return (
    <DashboardShellFrame email={user?.email ?? ""} account={accountIdentityFromUser(user)}>
      {children}
    </DashboardShellFrame>
  );
}
