import { ogImage, OG_SIZE } from "@/lib/og-image";

export const alt = "Domande frequenti su AgentCloud";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Domande frequenti", "Setup, integrazioni, prezzi e sicurezza.");
}
