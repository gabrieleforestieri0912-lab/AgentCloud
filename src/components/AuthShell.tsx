import Image from "next/image";
import Link from "next/link";

/**
 * Cornice di accesso e registrazione: stesso fondo del sito, logo in alto
 * (porta alla home) e il form al centro in una card con bordo sottile.
 */
export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-dvh flex-col items-center surface-base px-4 pb-10 pt-8 sm:pt-12">
      <Link href="/" className="group flex items-center gap-2.5">
        <span className="relative h-10 w-10 shrink-0">
          <Image src="/agentcloud-transparent.png" alt="" fill className="object-contain" priority />
        </span>
        <span className="text-xl font-bold tracking-tight text-[var(--ink)] transition-colors group-hover:text-brand-300">
          AgentCloud
        </span>
      </Link>
      <div className="flex w-full flex-1 items-center justify-center py-8">
        <div className="w-full max-w-md rounded-2xl border border-[var(--line)] surface-raised p-6 sm:p-8">
          {children}
        </div>
      </div>
    </main>
  );
}
