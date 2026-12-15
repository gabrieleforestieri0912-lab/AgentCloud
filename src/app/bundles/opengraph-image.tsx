import { ogImage, OG_SIZE } from "@/lib/og-image";

export const alt = "AgentCloud — Pacchetti di agenti AI con sconti fino al 30%";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Pacchetti di agenti AI", "Più agenti insieme, fino al 30% in meno.");
}
