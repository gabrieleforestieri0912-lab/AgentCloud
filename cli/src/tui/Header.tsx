import React from "react";
import { Box, Text } from "ink";
import { theme } from "./theme.js";

/**
 * Intestazione della TUI, alta 2 righe: nome e versione a sinistra, account
 * a destra (email e piano, oppure come entrare), una linea sotto.
 * L'agente attivo non si ripete qui: è nella scheda, nell'input e nel footer.
 */
export function Header({
  version,
  email,
  plan,
  authenticated,
  width,
}: {
  version: string;
  email?: string | null;
  plan?: string | null;
  authenticated: boolean;
  /** Colonne della chat: con il pannello dei file aperto sono meno del terminale. */
  width: number;
}) {
  return (
    <Box flexDirection="column">
      <Box justifyContent="space-between" paddingX={1}>
        <Text wrap="truncate">
          <Text bold color={theme.primary}>
            AgentCloud
          </Text>
          <Text color={theme.muted}> {version}</Text>
        </Text>
        {authenticated ? (
          <Text wrap="truncate">
            {email ? <Text color={theme.text}>{email}</Text> : null}
            {plan ? <Text color={theme.muted}>  piano {plan}</Text> : null}
          </Text>
        ) : (
          <Text wrap="truncate">
            <Text color={theme.warning}>Non hai effettuato l&apos;accesso</Text>
            <Text color={theme.muted}>  scrivi </Text>
            <Text color={theme.accent}>/login</Text>
          </Text>
        )}
      </Box>
      <Text color={theme.border}>{"─".repeat(Math.max(10, width))}</Text>
    </Box>
  );
}
