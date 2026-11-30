import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-response";
import { applyStoreSessionCookie, getStoreSession } from "@/lib/session";
import { selectShippingMethod } from "@/lib/zoho/checkout";

export async function POST(request) {
  try {
    const body = await request.json();
    const session = await getStoreSession();
    const { checkout, sessionUpdates } = await selectShippingMethod(
      session,
      body?.checkoutId,
      body?.shippingChargeId || body?.shippingId
    );

    const response = NextResponse.json({
      checkout,
      paymentUrl: checkout?.paymentUrl || null,
    });
    applyStoreSessionCookie(response, sessionUpdates);
    return response;
  } catch (error) {
    return apiErrorResponse(error, "Failed to select shipping method.");
  }
}
