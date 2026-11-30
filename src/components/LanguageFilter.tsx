"use client";
import { useState } from "react";

const LANGS = ["it", "en", "es", "fr", "de"];

export default function LanguageFilter({ onChange }: { onChange: (lang: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <select
      value={value}
      onChange={(e) => { setValue(e.target.value); onChange(e.target.value); }}
      className="border rounded p-2 text-sm"
    >
      <option value="">Tutte le lingue</option>
      {LANGS.map((l) => (
        <option key={l} value={l}>{l.toUpperCase()}</option>
      ))}
    </select>
  );
}