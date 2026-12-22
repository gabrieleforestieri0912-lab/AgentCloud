"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import HeroSection from "./HeroSection";
import { hasPreviewCookie } from "@/lib/command-center/flag";

// Solo chi ha il cookie di anteprima vede questa hero: caricata a parte, così i
// suoi testi (tutte le lingue) non pesano sulla home di ogni visitatore. Il
// server non la disegna mai (vedi lo snapshot `false` qui sotto).
const CreateHero = dynamic(() => import("./CreateHero"), { ssr: false });

const noop = () => () => {};

/** La home resta statica: la hero "Modalità Crea" la sceglie il browser se c'è il cookie di anteprima. */
export default function HomeHero() {
  const preview = useSyncExternalStore(noop, () => hasPreviewCookie(document.cookie), () => false);
  return preview ? <CreateHero /> : <HeroSection />;
}
