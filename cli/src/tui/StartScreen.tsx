/**
 * Schermata iniziale della chat (prima del primo messaggio): marchio a pixel
 * da `banner.ts` (funzioni pure) colorato qui con `theme` + `colorLevel()`,
 * mai hex scritti a mano. Al resize ridisegna con la nuova larghezza.
 */
import React from "react";
import { Box, Text } from "ink";
import { theme, colorLevel, supportsUnicode } from "./theme.js";
import { bannerVariant, bannerDesign, cloudDesign, cloudFits, fillHexAt, type BannerDesign } from "./banner.js";

/** Una riga del marchio in span di colore (celle adiacenti con lo stesso colore unite). */
function rowRuns(row: string, width: number): Array<{ text: string; color?: string }> {
  const level = colorLevel();
  const runs: Array<{ text: string; color?: string }> = [];
  [...row].forEach((ch, x) => {
    const color = level >= 3 ? fillHexAt(x, width) : level > 0 ? theme.primary : undefined;
    const last = runs[runs.length - 1];
    if (last && last.color === color) last.text += ch;
    else runs.push({ text: ch, color });
  });
  return runs;
}

function PixelArt({ design }: { design: BannerDesign }) {
  return (
    <Box flexDirection="column">
      {design.rows.map((row, y) => (
        <Text key={y} wrap="truncate">
          {rowRuns(row, design.width).map((run, i) => (
            <Text key={i} color={run.color}>
              {run.text}
            </Text>
          ))}
        </Text>
      ))}
    </Box>
  );
}

/**
 * Benvenuto della chat vuota: la nuvola del logo, il marchio a pixel nel
 * gradiente del sito e una riga che dice a cosa serve. Senza Unicode o sotto le 64 colonne resta
 * il nome in grassetto, su una riga sola.
 */
export function StartScreen({ columns, rows }: { columns: number; rows: number }) {
  const design = supportsUnicode() && bannerVariant(columns) === "pixel" ? bannerDesign() : null;
  return (
    <Box flexDirection="column" alignItems="center">
      {design && cloudFits(rows) ? (
        <Box marginBottom={1}>
          <PixelArt design={cloudDesign()} />
        </Box>
      ) : null}
      {design ? (
        <PixelArt design={design} />
      ) : (
        <Text bold color={colorLevel() > 0 ? theme.primary : undefined}>
          AgentCloud
        </Text>
      )}
      <Box marginTop={1}>
        <Text color={theme.muted} wrap="truncate">
          I tuoi agenti AI, dal terminale.
        </Text>
      </Box>
    </Box>
  );
}

/**
 * Riga di scorciatoie sotto l'input: tasti in accento, descrizione attenuata.
 * Una sola riga, troncata se il terminale è stretto.
 */
export function InputHints() {
  return (
    <Text wrap="truncate">
      <Text color={theme.accent}>Invio</Text>
      <Text color={theme.muted}> invia   </Text>
      <Text color={theme.accent}>/</Text>
      <Text color={theme.muted}> comandi   </Text>
      <Text color={theme.accent}>Ctrl+C</Text>
      <Text color={theme.muted}> esci</Text>
    </Text>
  );
}
