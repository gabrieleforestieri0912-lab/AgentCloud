"use client";

import { useEffect, useState } from "react";
import type { AgentNames } from "@/lib/agents";

/**
 * Nomi dati dall'utente ai suoi agenti, per i componenti che non li ricevono
 * dal server. Senza sessione o in errore restano i nomi del catalogo.
 */
export function useAgentNames(): AgentNames {
  const [names, setNames] = useState<AgentNames>({});
  useEffect(() => {
    let active = true;
    fetch("/api/agents/names", { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<{ names: AgentNames }>) : null))
      .then((data) => {
        if (active && data) setNames(data.names);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return names;
}
