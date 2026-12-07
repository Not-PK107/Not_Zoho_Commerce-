import { NextResponse } from "next/server";
import { apiErrorResponse, handleSessionMutation } from "@/lib/api-response";
import { applyStoreSessionCookie, getStoreSession } from "@/lib/session";
import { ZohoApiError } from "@/lib/zoho/client";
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

export function POST(request) {
  return handleSessionMutation(
    request,
    async (body, session) => {
      const iamadt = String(body?.iamadt || "").trim();
      const iambdt = String(body?.iambdt || "").trim();
      if (!iamadt || !iambdt) {
        throw new ZohoApiError("Portal session tokens are required.", {
          status: 400,
          code: "INVALID_PORTAL_SESSION",
        });
      }

      const portalCookies = { iamadt, iambdt };
      const current = await getCurrentPortalUser({ portalCookies });
      if (!current.authenticated) {
        throw new ZohoApiError("Invalid or expired Zoho portal session.", {
          status: 401,
          code: "PORTAL_UNAUTHENTICATED",
        });
      }

      return {
        payload: { authenticated: true, user: current.user },
        sessionUpdates: { ...session, portalCookies },
      };
    },
    "Failed to verify account session."
  );
}

export async function DELETE() {
  try {
    const session = await getStoreSession();
    const response = NextResponse.json({ authenticated: false, user: null });
    applyStoreSessionCookie(response, { ...session, portalCookies: null });
    return response;
  } catch (error) {
    return apiErrorResponse(error, "Failed to sign out.");
  }
}
