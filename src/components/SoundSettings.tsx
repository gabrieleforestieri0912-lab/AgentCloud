"use client";

import { useEffect, useState } from "react";
import { Volume2 } from "@/components/icons";
import { useLanguage } from "./LanguageProvider";
import Switch from "./ui/Switch";
import { soundsCopy } from "@/lib/i18n/sounds";
import { DEFAULT_SOUNDS, SOUND_EVENTS, previewSound, readSoundPrefs, saveSoundPrefs, type SoundPrefs } from "@/lib/sounds";

/** Suoni: interruttore generale, volume e un interruttore con ascolto per ogni suono. */
export default function SoundSettings() {
  const { locale } = useLanguage();
  const copy = soundsCopy(locale);
  const [prefs, setPrefs] = useState<SoundPrefs>(DEFAULT_SOUNDS);
  useEffect(() => {
    // Il localStorage esiste solo nel browser: il primo render usa i predefiniti.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPrefs(readSoundPrefs());
  }, []);
  const change = (next: SoundPrefs) => {
    setPrefs(next);
    saveSoundPrefs(next);
  };

  return (
    <div className="rounded-xl border border-line-hair surface-sunken p-3.5">
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0">
          <span className="block text-sm font-bold text-[var(--ink)]">{copy.title}</span>
          <span className="block text-xs text-[var(--ink-faint)]">{copy.desc}</span>
        </span>
        <Switch checked={prefs.on} onChange={(on) => change({ ...prefs, on })} label={copy.title} />
      </div>
      {prefs.on && (
        <div className="mt-3 space-y-1">
          <label className="flex items-center gap-3 py-1.5 text-xs font-bold text-[var(--ink-quiet)]">
            {copy.volume}
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={prefs.volume}
              onChange={(e) => setPrefs({ ...prefs, volume: Number(e.target.value) })}
              // Si salva al rilascio: trascinando non parte una richiesta per ogni passo.
              onPointerUp={() => change(prefs)}
              onKeyUp={() => change(prefs)}
              className="min-w-0 flex-1 accent-brand-500"
            />
            <span className="w-9 text-end tabular-nums">{prefs.volume}%</span>
          </label>
          {SOUND_EVENTS.map((event) => (
            <div key={event} className="flex items-center gap-2 py-1.5">
              <button
                type="button"
                onClick={() => previewSound(event, prefs.volume)}
                aria-label={`${copy.listen}: ${copy[event]}`}
                title={copy.listen}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full surface-tint-soft text-[var(--ink-quiet)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-brand-500"
              >
                <Volume2 size={15} aria-hidden />
              </button>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold text-[var(--ink-quiet)]">{copy[event]}</span>
                <span className="block text-xs text-[var(--ink-faint)]">{copy[`${event}Desc`]}</span>
              </span>
              <Switch checked={prefs[event]} onChange={(on) => change({ ...prefs, [event]: on })} label={copy[event]} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
