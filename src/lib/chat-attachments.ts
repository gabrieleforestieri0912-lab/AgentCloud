/**
 * Helper client-side per gli allegati (file/immagini) della chat.
 *
 * Come funziona: quando l'utente trascina, incolla o seleziona dei file, il
 * contenuto viene letto nel browser e normalizzato in un `ChatAttachment`
 * tipizzato. A seconda del tipo il contenuto è: testo grezzo (file di testo,
 * es. CSV/CV da far leggere all'agente), data URL (immagini, per l'anteprima
 * e per il tool `read_file`) o un breve segnaposto (binari illeggibili). I
 * limiti (8 MB per file, 6 file, 80k caratteri di testo) evitano che un
 * allegato enorme saturi la memoria del client o il contesto del modello.
 *
 * Immagini: `content` è ciò che viene inviato al modello (blocchi vision),
 * normalizzato in un formato leggibile e ridimensionato solo se necessario;
 * `previewUrl` è una miniatura WebP usata per l'anteprima e per la cronologia
 * in localStorage, così lo storage non si satura con i data URL originali.
 */

// .doc (Word 97-2003) escluso: non ha un lettore nel browser, solo .docx.
export const CHAT_ATTACH_ACCEPT =
  "image/*,.txt,.csv,.md,.json,.html,.xml,.log,.tsv,.yml,.yaml,.pdf,.docx";

export const CHAT_ATTACH_MAX_BYTES = 8 * 1024 * 1024;
export const CHAT_ATTACH_MAX_FILES = 6;
export const CHAT_ATTACH_TEXT_CAP = 80_000;
/** Lato massimo della miniatura salvata in bolla e in localStorage. */
export const CHAT_ATTACH_THUMB_MAX_SIDE = 384;
/** Lato massimo dell'immagine inviata al modello quando va ridimensionata. */
export const CHAT_ATTACH_VISION_MAX_SIDE = 1600;
/** Sotto questa soglia, e con un formato supportato, l'immagine va al modello
 *  così com'è (nessuna perdita di qualità). Sei foto devono stare in una
 *  richiesta (4,5 MB), e il canvas raddrizza le foto dei telefoni. */
export const CHAT_ATTACH_VISION_KEEP_BYTES = 500 * 1024;

/**
 * Istruzione quando l'utente invia immagini SENZA scrivere nulla.
 *
 * Prima qui c'era un prompt che forzava "descrivi l'immagine in modo
 * estremamente dettagliato": il modello risponda sempre con un'analisi
 * visiva — anche davanti a un quiz, dove l'utente vuole LA RISPOSTA, non
 * la descrizione. Ora il modello deve prima dedurre l'intento dall'immagine
 * e agire di conseguenza, e descrivere solo come ultima spiaggia.
 */
const IMAGE_ALONE_PROMPT = `L'utente ha inviato una o più immagini senza scrivere nulla. Dedici cosa vuole guardando cosa mostra l'immagine:

- Se contiene una domanda, un quiz, un test o un esercizio: dai SUBITO la risposta giusta — indica chiaramente quale opzione è corretta e spiegala in una o due righe. Se ci sono più domande, rispondi a tutte, in ordine.
- Se contiene un compito evidente (un errore da correggere, un testo da tradurre o scrivere, un dato da estrarre, un codice da scrivere): esegui il compito.
- Solo se l'intento non è deducibile (es. una foto senza nessuna richiesta): rispondi con UNA domanda breve e concreta su cosa deve farne ("Vuoi che …?"), senza descrivere l'immagine.

Mai una descrizione/analisi sistematica dell'immagine come risposta: non è ciò che l'utente cerca.`;

/**
 * Istruzione quando l'utente invia immagini E un testo: il testo è la
 * richiesta, le immagini sono il contesto a cui si riferisce. Restava
 * "descrivi in modo esaustivo" che copriva la vera domanda (es. "aiutami
 * con questo quiz" diventava una descrizione della schermata).
 */
const IMAGE_WITH_TEXT_DIRECTIVE = `L'utente ha allegato una o più immagini: sono il contesto della richiesta scritta sopra. Rispondi ESATTAMENTE a ciò che chiede usando le immagini. Se nelle immagini c'è una domanda, un quiz o un esercizio, indica subito la risposta giusta (quale opzione è corretta e perché). Non descrivere l'immagine per intero se non serve a rispondere.`;

export function buildVisionText(userText: string, hasImages: boolean): string {
  if (!hasImages) return userText.trim();
  const trimmed = userText.trim();
  if (!trimmed) return IMAGE_ALONE_PROMPT;
  return `${trimmed}\n\n---\n${IMAGE_WITH_TEXT_DIRECTIVE}`;
}

const TEXT_EXT = /\.(txt|csv|md|json|html|htm|xml|log|tsv|yml|yaml|css|js|ts|tsx|py|rb|go|sql)$/i;

export type ChatAttachmentKind = "image" | "text" | "file";

export type ChatAttachment = {
  id: string;
  name: string;
  kind: ChatAttachmentKind;
  mime: string;
  size: number;
  /** Corpo testuale, data URL (immagini) o breve segnaposto per i binari. */
  content: string;
  previewUrl?: string;
};

function isImageFile(file: File): boolean {
  return file.type.startsWith("image/") || /\.(png|jpe?g|gif|webp|svg|bmp)$/i.test(file.name);
}

/** Formati che il percorso vision (blocchi immagine) accetta così come sono. */
const VISION_MEDIA_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

/** Carica il file in un <img> per poterlo ridisegnare su canvas. */
function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("decode-failed"));
    };
    img.src = url;
  });
}

function imageSize(img: HTMLImageElement): { w: number; h: number } {
  // Gli SVG senza dimensioni esplicite riportano 0: usa un box di default per
  // non disegnare un canvas vuoto.
  return { w: img.naturalWidth || img.width || 300, h: img.naturalHeight || img.height || 150 };
}

/** Disegna l'immagine ridimensionata (lato massimo `maxSide`). */
function drawScaled(img: HTMLImageElement, maxSide: number): HTMLCanvasElement {
  const { w, h } = imageSize(img);
  const scale = Math.min(1, maxSide / Math.max(w, h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/**
 * Miniatura leggera per l'anteprima in bolla e per localStorage.
 * WebP (piccolo e con supporto all'alfa), con fallback JPEG. `null` quando il
 * browser non riesce a decodificare il file (es. HEIC): in quel caso si usa il
 * data URL originale.
 */
async function makeImageThumbnail(file: File): Promise<string | null> {
  try {
    const img = await loadImageElement(file);
    const canvas = drawScaled(img, CHAT_ATTACH_THUMB_MAX_SIDE);
    const webp = canvas.toDataURL("image/webp", 0.75);
    if (webp.startsWith("data:image/webp")) return webp;
    return canvas.toDataURL("image/jpeg", 0.75);
  } catch {
    return null;
  }
}

function canHaveAlpha(mime: string): boolean {
  return mime === "image/png" || mime === "image/webp" || mime === "image/gif" || mime === "image/svg+xml";
}

/**
 * Prepara il data URL che verrà inviato al modello.
 * - formato già supportato e non troppo pesante → invariato (qualità piena);
 * - formato non supportato (SVG, BMP, AVIF…) o immagine enorme → convertito su
 *   canvas in PNG (se può avere trasparenza) o JPEG, ridimensionato a
 *   `CHAT_ATTACH_VISION_MAX_SIDE`.
 * Ritorna `null` se non è possibile convertire: il chiamante tiene l'originale.
 */
async function normalizeImageForVision(file: File, original: string): Promise<string | null> {
  const mime = (file.type || "").toLowerCase();
  if (VISION_MEDIA_TYPES.includes(mime) && file.size <= CHAT_ATTACH_VISION_KEEP_BYTES) {
    return original;
  }
  try {
    const img = await loadImageElement(file);
    const canvas = drawScaled(img, CHAT_ATTACH_VISION_MAX_SIDE);
    return canHaveAlpha(mime) ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", 0.85);
  } catch {
    return null;
  }
}

function isTextFile(file: File): boolean {
  if (file.type.startsWith("text/")) return true;
  if (file.type === "application/json") return true;
  return TEXT_EXT.test(file.name);
}

function isPdfFile(file: File): boolean {
  return file.type === "application/pdf" || /\.pdf$/i.test(file.name);
}

function isDocxFile(file: File): boolean {
  return (
    file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    /\.docx$/i.test(file.name)
  );
}

/**
 * Testo di un PDF o di un .docx, estratto nel browser: il modello riceve il
 * contenuto vero e il file non passa dal server (niente limite di 4,5 MB).
 * Le librerie si caricano solo quando serve.
 */
export async function extractDocumentText(file: File): Promise<string> {
  const data = new Uint8Array(await file.arrayBuffer());
  if (isPdfFile(file)) {
    const { extractText } = await import("unpdf");
    const { text } = await extractText(data, { mergePages: true });
    return text.trim();
  }
  const mammoth = await import("mammoth");
  // Il build browser di mammoth legge `arrayBuffer`, quello Node (test) `buffer`.
  const input = { arrayBuffer: data.buffer, buffer: data.buffer };
  const { value } = await mammoth.extractRawText(input as { arrayBuffer: ArrayBuffer });
  return value.trim();
}

function readAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export async function readDroppedFiles(
  list: FileList | File[],
  existingCount: number,
): Promise<{ attachments: ChatAttachment[]; errors: string[] }> {
  const files = Array.from(list);
  const errors: string[] = [];
  const attachments: ChatAttachment[] = [];
  // Posti ancora liberi nel limite di file per messaggio.
  const room = Math.max(0, CHAT_ATTACH_MAX_FILES - existingCount);

  if (files.length + existingCount > CHAT_ATTACH_MAX_FILES) {
    errors.push("tooMany");
  }

  // I file in eccesso rispetto al limite vengono ignorati, non letti inutilmente.
  for (const file of files.slice(0, room)) {
    if (file.size > CHAT_ATTACH_MAX_BYTES) {
      errors.push(`tooLarge:${file.name}`);
      continue;
    }

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      if (isImageFile(file)) {
        // Due data URL con scopi diversi:
        //  - `content` va al modello (percorso vision): piena qualità se il
        //    formato è supportato, altrimenti convertito/ridimensionato;
        //  - `previewUrl` è la miniatura mostrata in bolla e salvata in
        //    localStorage: resta leggera per non saturare lo storage.
        // Entrambi sono data URL (non blob:) così sopravvivono al reload.
        const original = await readAsDataUrl(file);
        const content = (await normalizeImageForVision(file, original)) ?? original;
        const previewUrl = (await makeImageThumbnail(file)) ?? content;
        attachments.push({
          id,
          name: file.name,
          kind: "image",
          mime: file.type || "image/*",
          size: file.size,
          content,
          previewUrl,
        });
      } else if (isTextFile(file)) {
        // I file di testo vengono letti e troncati a un tetto per non saturare
        // il contesto del modello con documenti enormi.
        const raw = await readAsText(file);
        attachments.push({
          id,
          name: file.name,
          kind: "text",
          mime: file.type || "text/plain",
          size: file.size,
          content: raw.slice(0, CHAT_ATTACH_TEXT_CAP),
        });
      } else if (isPdfFile(file) || isDocxFile(file)) {
        const text = await extractDocumentText(file);
        attachments.push({
          id,
          name: file.name,
          kind: "text",
          mime: file.type || "application/octet-stream",
          size: file.size,
          // Un PDF scansionato non ha testo: il modello deve saperlo.
          content: text
            ? text.slice(0, CHAT_ATTACH_TEXT_CAP)
            : `[${file.name}: nessun testo leggibile, probabilmente è una scansione]`,
        });
      } else {
        // Altri binari: non leggibili nel browser, si manda solo un
        // segnaposto descrittivo così l'agente sa che esiste ma non può leggerlo.
        attachments.push({
          id,
          name: file.name,
          kind: "file",
          mime: file.type || "application/octet-stream",
          size: file.size,
          content: `[file binario: ${file.name}, ${file.type || "unknown"}, ${file.size} byte]`,
        });
      }
    } catch {
      errors.push(`failed:${file.name}`);
    }
  }

  return { attachments, errors };
}

// Mappa nome-file → contenuto: è il formato che gli endpoint agente (/api/agent/run)
// accettano nel campo `files`, così i tool come read_file trovano i file per nome.
export function toFilesMap(items: ChatAttachment[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const item of items) {
    out[item.name] = item.content;
  }
  return out;
}

/**
 * Compone il contenuto del messaggio utente che viene inviato all'API.
 *
 * Le immagini NON vengono incluse come testo con nome file: sono inviate a
 * parte come blocchi vision (base64) così Claude le vede davvero. Il nome
 * file non compare mai nel messaggio AI (richiesta: non mostrare filename).
 * Per i file di testo il contenuto viene incluso senza header col filename.
 */
export function composeUserContent(text: string, items: ChatAttachment[]): string {
  const trimmed = text.trim();
  const nonImage = items.filter((i) => i.kind !== "image");
  if (nonImage.length === 0) return trimmed;

  const lines = [
    trimmed,
    trimmed ? "" : "",
    "---",
    "Allegati dell'utente:",
  ];

  for (const item of nonImage) {
    if (item.kind === "text") {
      lines.push("", item.content);
    } else {
      // file binario: segnaposto già senza nome file visibile? lo manteniamo generico
      lines.push("", item.content);
    }
  }

  return lines.filter((l, i) => !(i === 0 && l === "")).join("\n").trim();
}

/**
 * Estrae i blocchi vision per le immagini allegate (Anthropic image blocks).
 * Ritorna array pronto per LLMMessage content. Il nome file non è mai esposto.
 */
export function toVisionBlocks(items: ChatAttachment[]): Array<{ type: "image"; source: { type: "base64"; media_type: string; data: string } }> {
  const blocks: Array<{ type: "image"; source: { type: "base64"; media_type: string; data: string } }> = [];
  for (const item of items) {
    if (item.kind !== "image") continue;
    const url = item.content; // data URL
    const m = url.match(/^data:([^;]+);base64,(.*)$/);
    if (!m) continue;
    const mediaType = m[1] || item.mime || "image/png";
    const data = m[2];
    // Anthropic supporta: image/jpeg, image/png, image/gif, image/webp
    const allowed = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    const normalized = allowed.includes(mediaType) ? mediaType : "image/png";
    blocks.push({ type: "image", source: { type: "base64", media_type: normalized, data } });
  }
  return blocks;
}

// Libera l'URL blob dell'anteprima quando l'allegato viene rimosso: senza
// revoke ogni immagine trascinata lascerebbe una perdita di memoria nel browser.
export function revokeAttachmentPreview(item: ChatAttachment) {
  if (item.previewUrl?.startsWith("blob:")) {
    URL.revokeObjectURL(item.previewUrl);
  }
}
