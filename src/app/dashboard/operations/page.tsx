import { notFound } from "next/navigation";
import { prototypePagesEnabled } from "@/lib/prototype-pages";
import OperationsPrototype from "./prototype";

/** Prototipo nascosto in produzione: vedi src/lib/prototype-pages.ts. */
export default function OperationsPage(props: { searchParams: Promise<{ project?: string | string[] }> }) {
  if (!prototypePagesEnabled()) notFound();
  return <OperationsPrototype {...props} />;
}
