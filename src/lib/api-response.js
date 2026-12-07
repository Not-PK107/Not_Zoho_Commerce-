import { NextResponse } from "next/server";
import { applyStoreSessionCookie, getStoreSession } from "@/lib/session";
import { ZohoApiError } from "@/lib/zoho/client";

export function apiErrorResponse(error, fallbackMessage = "An unexpected error occurred.") {
  let response;
  if (error instanceof ZohoApiError) {
    response = NextResponse.json(
      {
        error: {
          message: error.message,
          code: error.code,
          isConfigError: Boolean(error.isConfigError),
        },
      },
      { status: error.status || 500 }
    );
  } else {
    const status = Number(error?.status) || 500;
    response = NextResponse.json(
      {
        error: {
          message: error?.message || fallbackMessage,
          code: error?.code || "INTERNAL_ERROR",
          isConfigError: Boolean(error?.isConfigError),
        },
      },
      { status }
    );
  }

  if (error?.clearedSession) {
    applyStoreSessionCookie(response, error.clearedSession);
  }

  return response;
}

/**
 * Shared wrapper for POST/PUT/DELETE route handlers that parse a JSON body,
 * read the encrypted store session, run a mutation, and persist updated session cookies.
 */
export async function handleSessionMutation(request, handler, fallbackMessage) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      throw new ZohoApiError("Invalid JSON request body.", {
        status: 400,
        code: "INVALID_JSON",
      });
    }
    const session = await getStoreSession();
    const { payload, sessionUpdates } = await handler(body, session);

    const response = NextResponse.json(payload);
    if (sessionUpdates) {
      applyStoreSessionCookie(response, sessionUpdates);
    }
    return response;
  } catch (error) {
    return apiErrorResponse(error, fallbackMessage);
  }
}
