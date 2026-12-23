import React from "react";
import { Box, Text } from "ink";
import { theme } from "./theme.js";
import type { AgentLimit } from "../api.js";

/**
 * Footer di una riga: a sinistra lo stato (connessione, agente, cartella,
 * messaggi gratuiti), a destra le scorciatoie, che spariscono se non c'è
 * spazio invece di essere troncate a metà.
 */
export function StatusBar({
  agentName,
  cwd,
  online,
  loggedIn,
  limit,
  width,
}: {
  agentName: string;
  cwd: string;
  /** null = nessuna risposta ancora: vale lo stato del login. */
  online: boolean | null;
  loggedIn: boolean;
  limit?: AgentLimit | null;
  width: number;
}) {
  // Il login riuscito prova già che l'API risponde: "connessione…" restava
  // a schermo finché non si mandava il primo messaggio.
  const state = !loggedIn
    ? { label: "ospite", color: theme.warning }
    : online === false
      ? { label: "offline", color: theme.error }
      : { label: "online", color: theme.success };
  const remaining = limit && limit.unlimited === false ? limit.remaining : null;

  const unit = loggedIn ? "crediti" : "msg gratuiti";

  const left = `● ${state.label}  ${agentName}  ${cwd}${remaining !== null ? `  ${remaining} ${unit}` : ""}`;
  const shortcuts = "/ comandi  Ctrl+T scheda  Esc ferma  Ctrl+C esci";
  const showShortcuts = left.length + shortcuts.length + 6 <= width;

  return (
    <Box justifyContent="space-between" paddingX={1} width={width}>
      <Text wrap="truncate">
        <Text color={state.color}>● </Text>
        <Text color={theme.muted}>{state.label}  </Text>
        <Text color={theme.text}>{agentName}</Text>
        <Text color={theme.muted}>  {cwd}</Text>
        {remaining !== null ? (
          <Text color={remaining > 0 ? theme.muted : theme.error}>  {remaining} {unit}</Text>
        ) : null}
      </Text>
      {showShortcuts ? (
        <Text wrap="truncate">
          <Text color={theme.accent}>/</Text>
          <Text color={theme.muted}> comandi  </Text>
          <Text color={theme.accent}>Ctrl+T</Text>
          <Text color={theme.muted}> scheda  </Text>
          <Text color={theme.accent}>Esc</Text>
          <Text color={theme.muted}> ferma  </Text>
          <Text color={theme.accent}>Ctrl+C</Text>
          <Text color={theme.muted}> esci</Text>
        </Text>
      ) : null}
    </Box>
  );
}
