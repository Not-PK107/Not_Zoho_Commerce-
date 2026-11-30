import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-response";
import { applyStoreSessionCookie, getStoreSession } from "@/lib/session";
import { applyCheckoutCoupon } from "@/lib/zoho/checkout";

export async function POST(request) {
  try {
    const body = await request.json();
    const session = await getStoreSession();
    const { checkout, sessionUpdates } = await applyCheckoutCoupon(
      session,
      body?.checkoutId,
      body?.couponCode || ""
    );

    const response = NextResponse.json({
      checkout,
      paymentUrl: checkout?.paymentUrl || null,
    });
    applyStoreSessionCookie(response, sessionUpdates);
    return response;
  } catch (error) {
    return apiErrorResponse(error, "Failed to apply coupon.");
  }
}
