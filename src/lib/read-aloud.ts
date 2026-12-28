/** Testo di una risposta pronto per la voce del browser: senza Markdown, codice, file e marcatori. */
import { stripCartMarkers, stripDisconnectedMarkers } from "@/components/chat/chat-model";
import { parseChatFiles } from "@/lib/chat-files";
import { stripConnectMarkers } from "@/lib/integrations";

export function speakableText(raw: string): string {
  return parseChatFiles(stripDisconnectedMarkers(stripCartMarkers(stripConnectMarkers(raw))))
    .text.replace(/```[\s\S]*?(?:```|$)/g, "\n")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<?https?:\/\/[^\s>)]+>?/g, "")
    .replace(/<\/?[a-z][^>]*>/gi, " ")
    .replace(/^[ \t]*\|?[ \t:|-]*-{3,}[ \t:|-]*$/gm, "")
    .replace(/^[ \t]*\|(.*?)\|?[ \t]*$/gm, (_, row: string) => row.split("|").map((c) => c.trim()).filter(Boolean).join(", "))
    .replace(/^\s*(?:#{1,6}|>|[-*+])\s+/gm, "")
    .replace(/(\*\*|__|~~|`)/g, "")
    .replace(/(^|[^\p{L}\p{N}])[*_]([^*_\n]+)[*_](?![\p{L}\p{N}])/gu, "$1$2")
    .replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .trim();
}

/** Frasi brevi: Chrome interrompe da solo una lettura lunga in un pezzo unico. */
export function speechChunks(text: string): string[] {
  return text
    .split(/(?<=[.!?…])\s+|(?<=[。！？])|\n+/)
    .flatMap((sentence) => sentence.match(/.{1,200}(?:\s|$)|.{1,200}/g) ?? [])
    .map((chunk) => chunk.trim())
    .filter(Boolean);
}
