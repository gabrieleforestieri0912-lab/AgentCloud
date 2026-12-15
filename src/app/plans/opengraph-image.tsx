import { ogImage, OG_SIZE } from "@/lib/og-image";

export const alt = "Piani e prezzi di AgentCloud";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Piani e prezzi", "Agenti inclusi nel piano. 14 giorni gratis, senza carta.");
}
