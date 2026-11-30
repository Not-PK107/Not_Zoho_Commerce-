import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-response";
import { applyStoreSessionCookie, getStoreSession } from "@/lib/session";
import { startDirectPaymentGateway } from "@/lib/zoho/checkout";

export async function POST(request) {
  try {
    const body = await request.json();
    const session = await getStoreSession();
    const { checkout, paymentUrl, sessionUpdates } =
      await startDirectPaymentGateway(
        session,
        body?.checkoutId,
        body?.paymentMethod || "card"
      );

    const response = NextResponse.json({ checkout, paymentUrl });
    applyStoreSessionCookie(response, sessionUpdates);
    return response;
  } catch (error) {
    return apiErrorResponse(error, "Failed to initiate payment gateway.");
  }
}
