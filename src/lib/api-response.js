import { NextResponse } from "next/server";
import { applyStoreSessionCookie } from "@/lib/session";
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

  if (error?.clearedSession && process.env.SESSION_SECRET?.length >= 16) {
    applyStoreSessionCookie(response, error.clearedSession);
  }

  return response;
}
