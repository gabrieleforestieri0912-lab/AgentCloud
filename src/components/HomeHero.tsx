"use client";

import { useSyncExternalStore } from "react";
import HeroSection from "./HeroSection";
import CreateHero from "./CreateHero";
import { hasPreviewCookie } from "@/lib/command-center/flag";

const noop = () => () => {};

/** La home resta statica: la hero "Modalità Crea" la sceglie il browser se c'è il cookie di anteprima. */
export default function HomeHero() {
  const preview = useSyncExternalStore(noop, () => hasPreviewCookie(document.cookie), () => false);
  return preview ? <CreateHero /> : <HeroSection />;
}
