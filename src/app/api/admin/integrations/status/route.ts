import { NextResponse } from "next/server";
import { listTenants } from "@/lib/tenants";
import { verifyAdminApiToken } from "@/lib/admin-token";

export async function GET(req: Request) {
  if (!verifyAdminApiToken(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const url = new URL(req.url);
  const requestedTenant = url.searchParams.get("tenant");
  const tenants = listTenants().filter((tenant) => !requestedTenant || tenant.id === requestedTenant);
  return NextResponse.json({ integrations: tenants }, { headers: { "Cache-Control": "no-store" } });
}
