"use client";
import { useEffect } from "react";

const MAP: Record<string, string> = {
 prezzi: "pricing",
 "come-funziona": "how-it-works",
 funzionalita: "features",
 prova: "try-agent",
 casi: "use-cases",
 soluzioni: "solutions",
 integrazioni: "integrations",
 marketplace: "agent-store",
};

export default function HashRedirect() {
 useEffect(() => {
 const hash = window.location.hash.replace(/^#/, "");
 if (hash && MAP[hash]) {
 window.location.hash = MAP[hash];
 }
 }, []);
 return null;
}