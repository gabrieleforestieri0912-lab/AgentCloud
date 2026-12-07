import { redirect } from "next/navigation";
import { connectionsUrl } from "@/lib/connections-redirect";

/** Pagina confluita in /dashboard/connections. */
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  redirect(connectionsUrl(await searchParams, "mcp"));
}
