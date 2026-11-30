import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-response";
import { applyStoreSessionCookie, getStoreSession } from "@/lib/session";
import { verifyOrderById } from "@/lib/zoho/checkout";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get("orderId") || searchParams.get("salesorder_id") || "";
    const session = await getStoreSession();
    const verification = await verifyOrderById(orderId, session);
    const response = NextResponse.json(verification);

    if (verification.verified && process.env.SESSION_SECRET?.length >= 16) {
      applyStoreSessionCookie(response, {
        ...session,
        cartId: null,
        checkoutId: null,
      });
    }

    return response;
  } catch (error) {
    return apiErrorResponse(error, "Failed to verify order.");
  }
}
