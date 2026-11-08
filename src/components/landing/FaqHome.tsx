"use client";
import { useState } from "react";
import { FAQ } from "@/data/landing";

export default function FaqHome() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="mx-auto max-w-3xl px-6 py-20">
      <h2 className="text-3xl font-bold text-white">Domande frequenti</h2>
      <div className="mt-8 divide-y divide-white/5">
        {FAQ.map((item, i) => (
          <div key={item.q}>
            <button
              onClick={() => setOpen(open === i ? null : i)}
              aria-expanded={open === i}
              className="flex w-full items-center justify-between py-4 text-left text-white"
            >
              {item.q}
              <span>{open === i ? "−" : "+"}</span>
            </button>
            {open === i && <p className="pb-4 text-sm text-neutral-400">{item.a}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}