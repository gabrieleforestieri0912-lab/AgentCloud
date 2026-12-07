import { notFound } from "next/navigation";
import { prototypePagesEnabled } from "@/lib/prototype-pages";
import PlanPrototype from "./prototype";

/** Prototipo nascosto in produzione: vedi src/lib/prototype-pages.ts. */
export default function PlanPage() {
  if (!prototypePagesEnabled()) notFound();
  return <PlanPrototype />;
}
