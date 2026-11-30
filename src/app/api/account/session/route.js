import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-response";
import { applyStoreSessionCookie, getStoreSession } from "@/lib/session";
import { getCurrentPortalUser, getPortalUrls } from "@/lib/zoho/portal";

export async function GET() {
  try {
    const session = await getStoreSession();
    const portalUrls = await getPortalUrls().catch(() => null);
    const current = await getCurrentPortalUser(session);

    return NextResponse.json({
      authenticated: current.authenticated,
      user: current.user,
      portalUrls,
    });
  } catch (error) {
    return apiErrorResponse(error, "Failed to load account session.");
  }
}

export async function DELETE() {
  try {
    const session = await getStoreSession();
    const response = NextResponse.json({ authenticated: false, user: null });
    if (process.env.SESSION_SECRET?.length >= 16) {
      applyStoreSessionCookie(response, { ...session, portalCookies: null });
    }
    return response;
  } catch (error) {
    return apiErrorResponse(error, "Failed to sign out.");
  }
}
