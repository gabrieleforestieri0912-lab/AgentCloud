import { ogImage, OG_SIZE } from "@/lib/og-image";

export const alt = "AgentCloud: il tuo business online con un team AI";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage("Il tuo business online, con un team AI", "Ti crea il sito, lo revisiona, ti dà idee e lavora con i tuoi strumenti.");
}
