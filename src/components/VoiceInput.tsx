"use client";

/**
 * Dettatura per il composer della chat: il microfono riempie l'input con il
 * testo parlato.
 *
 * Due motori (scelta in `lib/dictation.ts`):
 * - Web Speech del browser (Chrome/Edge/Safari): testo in tempo reale;
 * - registrazione + `/api/transcribe` (app desktop, Firefox, o quando il
 *   servizio del browser fallisce): il testo arriva quando fermi.
 * Gli errori (permesso negato, nessun microfono, trascrizione fallita) si
 * vedono accanto al pulsante invece di finire solo nella console.
 */
import { useState, useRef, useCallback, useEffect } from "react";
import { Mic, Square, Loader2 } from "@/components/icons";
import { useLanguage } from "./LanguageProvider";
import { chatToolsCopy } from "@/lib/i18n/chat-tools";
import {
 dictationLanguage,
 onSpeechError,
 pickEngine,
 recorderMimeType,
 type DictationEngine,
} from "@/lib/dictation";

interface VoiceInputProps {
 onTranscript: (text: string) => void;
 disabled?: boolean;
}

type Phase = "idle" | "listening" | "transcribing";

export default function VoiceInput({ onTranscript, disabled = false }: VoiceInputProps) {
 const { dict, locale } = useLanguage();
 const copy = chatToolsCopy(locale).voice;
 const [engine, setEngine] = useState<DictationEngine | null>(null);
 const [phase, setPhase] = useState<Phase>("idle");
 const [interim, setInterim] = useState("");
 const [notice, setNotice] = useState("");
 const recognitionRef = useRef<SpeechRecognition | null>(null);
 const recorderRef = useRef<MediaRecorder | null>(null);
 const onTranscriptRef = useRef(onTranscript);
 useEffect(() => {
 onTranscriptRef.current = onTranscript;
 }, [onTranscript]);

 useEffect(() => {
 // eslint-disable-next-line react-hooks/set-state-in-effect -- capacità del browser note solo dopo il mount
 setEngine(
 pickEngine({
 speech: Boolean(window.SpeechRecognition || window.webkitSpeechRecognition),
 recorder: Boolean(navigator.mediaDevices) && typeof MediaRecorder !== "undefined",
 desktop: Boolean(window.agentcloud),
 }),
 );
 }, []);

 useEffect(() => {
 if (!notice) return;
 const timer = setTimeout(() => setNotice(""), 5000);
 return () => clearTimeout(timer);
 }, [notice]);

 const transcribe = useCallback(
 async (audio: Blob) => {
 setPhase("transcribing");
 try {
 const form = new FormData();
 form.append("audio", audio, "dictation");
 form.append("language", locale);
 const res = await fetch("/api/transcribe", { method: "POST", body: form });
 const data = (await res.json().catch(() => ({}))) as { text?: string; error?: string };
 if (res.ok) {
 if (data.text) onTranscriptRef.current(data.text);
 } else if (res.status === 401) setNotice(copy.signIn);
 else if (res.status === 503) setNotice(copy.unavailable);
 else setNotice(copy.failed);
 } catch {
 setNotice(copy.failed);
 } finally {
 setPhase("idle");
 }
 },
 [copy, locale],
 );

 const startRecording = useCallback(async () => {
 let stream: MediaStream;
 try {
 stream = await navigator.mediaDevices.getUserMedia({ audio: true });
 } catch (error) {
 const name = (error as DOMException)?.name;
 setNotice(name === "NotFoundError" ? copy.noMic : copy.denied);
 setPhase("idle");
 return;
 }
 const mimeType = recorderMimeType((t) => MediaRecorder.isTypeSupported(t));
 const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
 const chunks: Blob[] = [];
 recorder.ondataavailable = (e) => {
 if (e.data.size > 0) chunks.push(e.data);
 };
 recorder.onstop = () => {
 stream.getTracks().forEach((t) => t.stop());
 recorderRef.current = null;
 const audio = new Blob(chunks, { type: recorder.mimeType || mimeType || "audio/webm" });
 if (audio.size > 0) void transcribe(audio);
 else setPhase("idle");
 };
 recorderRef.current = recorder;
 recorder.start();
 setPhase("listening");
 }, [copy, transcribe]);

 const startSpeech = useCallback(() => {
 const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
 if (!Recognition) return;
 const recognition = new Recognition();
 recognition.continuous = true;
 recognition.interimResults = true;
 recognition.lang = dictationLanguage(locale, navigator.language);
 let heard = false;

 recognition.onresult = (event: SpeechRecognitionEvent) => {
 heard = true;
 let partial = "";
 for (let i = event.resultIndex; i < event.results.length; i++) {
 const text = event.results[i][0].transcript;
 if (event.results[i].isFinal) onTranscriptRef.current(text.trim());
 else partial += text;
 }
 setInterim(partial);
 };
 recognition.onerror = (event) => {
 const action = onSpeechError(event.error);
 if (action === "denied") setNotice(copy.denied);
 // Il servizio del browser non risponde: da qui in poi registra e
 // trascrive sul server, ripartendo subito se non ha sentito nulla.
 if (action === "record") {
 recognitionRef.current = null;
 setEngine("record");
 if (!heard) void startRecording();
 }
 };
 recognition.onend = () => {
 if (recognitionRef.current === recognition) recognitionRef.current = null;
 setInterim("");
 setPhase((p) => (p === "listening" && !recorderRef.current ? "idle" : p));
 };

 recognitionRef.current = recognition;
 recognition.start();
 setPhase("listening");
 }, [copy, locale, startRecording]);

 const stop = useCallback(() => {
 recognitionRef.current?.stop();
 if (recorderRef.current?.state === "recording") recorderRef.current.stop();
 }, []);

 const toggle = useCallback(() => {
 setNotice("");
 if (phase === "listening") return stop();
 if (phase !== "idle") return;
 if (engine === "speech") startSpeech();
 else void startRecording();
 }, [engine, phase, startRecording, startSpeech, stop]);

 useEffect(
 () => () => {
 recognitionRef.current?.abort();
 const recorder = recorderRef.current;
 if (recorder) {
 recorder.onstop = null;
 if (recorder.state === "recording") recorder.stop();
 recorder.stream.getTracks().forEach((t) => t.stop());
 }
 },
 [],
 );

 if (!engine) return null;

 const listening = phase === "listening";
 const label = listening ? dict.common.voiceStop : dict.common.voiceStart;
 const status = notice || interim || (listening ? copy.listening : phase === "transcribing" ? copy.transcribing : "");

 return (
 <div className="flex items-center gap-1">
 {status && (
 <span
 role="status"
 className={`max-w-[180px] truncate text-[11px] ${notice ? "text-red-400" : "text-[var(--ink-faint)] italic"}`}
 >
 {status}
 </span>
 )}
 <button
 type="button"
 onClick={toggle}
 disabled={disabled || phase === "transcribing"}
 className={`h-8 w-8 rounded-lg flex items-center justify-center transition-colors shrink-0 active:scale-[0.98] ${
 listening
 ? "bg-red-500/20 text-red-400"
 : "text-[var(--ink-muted)] hover:text-[var(--ink)] hover:surface-tint-hover"
 } disabled:opacity-50 disabled:cursor-not-allowed`}
 title={label}
 aria-label={label}
 aria-pressed={listening}
 >
 {phase === "transcribing" ? (
 <Loader2 size={16} className="animate-spin" />
 ) : listening ? (
 <Square size={13} fill="currentColor" />
 ) : (
 <Mic size={16} />
 )}
 </button>
 </div>
 );
}
