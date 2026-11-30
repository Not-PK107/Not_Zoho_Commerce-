import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-response";
import { getStoreSession } from "@/lib/session";
import { getPortalOrders } from "@/lib/zoho/portal";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const session = await getStoreSession();
    const orders = await getPortalOrders(
      session,
      searchParams.get("filterDate") || ""
    );
    return NextResponse.json({ orders });
  } catch (error) {
    return apiErrorResponse(error, "Failed to load orders.");
  }
}
