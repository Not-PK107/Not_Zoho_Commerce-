import { NextResponse } from "next/server";
import { getConfigStatus } from "@/lib/env";

export async function GET() {
  const status = getConfigStatus();
  return NextResponse.json({
    ok: status.hasAdminOAuth && status.hasSessionSecret,
    config: status,
  });
}
