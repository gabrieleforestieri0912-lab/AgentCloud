import { notFound } from "next/navigation";
import { prototypePagesEnabled } from "@/lib/prototype-pages";
import AuditPrototype from "./prototype";

/** Prototipo nascosto in produzione: vedi src/lib/prototype-pages.ts. */
export default function AuditPage() {
  if (!prototypePagesEnabled()) notFound();
  return <AuditPrototype />;
}
