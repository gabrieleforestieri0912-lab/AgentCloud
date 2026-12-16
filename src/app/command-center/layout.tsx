import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { PREVIEW_COOKIE, PREVIEW_VALUE } from "@/lib/command-center/flag";
import CommandCenterShell from "@/components/command-center/CommandCenterShell";

export const metadata: Metadata = { title: "Command Center", robots: { index: false, follow: false } };

/** Anteprima dietro flag: senza il cookie la pagina non esiste. Il layout tiene lo stato tra le sezioni. */
export default async function CommandCenterLayout({ children }: { children: React.ReactNode }) {
  if ((await cookies()).get(PREVIEW_COOKIE)?.value !== PREVIEW_VALUE) notFound();
  return (
    <>
      <CommandCenterShell />
      {children}
    </>
  );
}
