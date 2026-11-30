import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-response";
import { applyStoreSessionCookie, getStoreSession } from "@/lib/session";
import { processOfflinePayment } from "@/lib/zoho/checkout";

export async function POST(request) {
  try {
    const body = await request.json();
    const session = await getStoreSession();
    const { result, redirectUrl, sessionUpdates } = await processOfflinePayment(
      session,
      body?.checkoutId,
      body?.paymentGateway || 1001
    );

    const response = NextResponse.json({ result, redirectUrl });
    applyStoreSessionCookie(response, sessionUpdates);
    return response;
  } catch (error) {
    return apiErrorResponse(error, "Failed to process offline order.");
  }
}
