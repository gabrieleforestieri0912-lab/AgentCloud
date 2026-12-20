import React, { useState } from "react";
import { Box, Text, useInput } from "ink";
import { theme } from "./theme.js";
import { COMMANDS } from "./commands.js";

/**
 * Overlay /help: l'elenco completo dei comandi (quelli della chat e quelli
 * della CLI) più le scorciatoie. Scorre con le frecce, Esc o Invio chiude.
 */
export function HelpOverlay({ height, onClose }: { height: number; onClose: () => void }) {
  const [offset, setOffset] = useState(0);

  // Righe fisse: bordi (2) + titolo (1) + contatore (1) + le tre sezioni
  // sotto (4 righe ciascuna) = 16. Con 12 l'overlay superava lo schermo e Ink
  // perdeva una riga, lasciando pezzi di testo sovrapposti.
  const listHeight = Math.max(4, height - 16);
  const nameWidth = Math.max(...COMMANDS.map((c) => c.name.length)) + 2;
  const maxOffset = Math.max(0, COMMANDS.length - listHeight);

  useInput((_input, key) => {
    if (key.escape || key.return) {
      onClose();
      return;
    }
    if (key.upArrow) setOffset((o) => Math.max(0, o - 1));
    if (key.downArrow) setOffset((o) => Math.min(maxOffset, o + 1));
  });

  const visible = COMMANDS.slice(offset, offset + listHeight);

  return (
    <Box flexDirection="column" height={height}>
      <Box
        borderStyle="single"
        borderColor={theme.primary}
        backgroundColor={theme.panelBg}
        paddingX={1}
        flexDirection="column"
        flexGrow={1}
      >
        <Text bold>
          Comandi<Text color={theme.muted}>   ↑↓ scorri   Esc chiudi</Text>
        </Text>
        {visible.map((c) => (
          <Text key={c.name} wrap="truncate">
            <Text color={theme.accent}>/{c.name.padEnd(nameWidth)}</Text>
            <Text color={theme.muted}>{c.description}</Text>
          </Text>
        ))}
        {COMMANDS.length > listHeight ? (
          <Text color={theme.muted}>
            {offset + 1}-{Math.min(COMMANDS.length, offset + listHeight)} di {COMMANDS.length}
          </Text>
        ) : null}
        <Text> </Text>
        <Text bold>Schede</Text>
        <Text color={theme.muted}>Ctrl+T nuova   Ctrl+W chiudi   Alt+1…9 vai   Alt+←/→ scorri</Text>
        <Text color={theme.muted}>/tabs elenca le schede, Invio apre quella scelta</Text>
        <Text> </Text>
        <Text bold>Scorciatoie</Text>
        <Text color={theme.muted}>Invio invia   Maiusc+Invio o Ctrl+J va a capo   Esc ferma la risposta</Text>
        <Text color={theme.muted}>Tab passa ai file modificati   Ctrl+B mostra/nasconde i file   Ctrl+C esce e salva</Text>
        <Text> </Text>
        <Text bold>Equivalenti dalla CLI</Text>
        <Text color={theme.muted}>agentcloud --help   agentcloud login   agentcloud logout   agentcloud whoami</Text>
        <Text color={theme.muted}>agentcloud usage   agentcloud agents catalog   agentcloud run &lt;agente&gt; &quot;…&quot;</Text>
      </Box>
    </Box>
  );
}
