import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-response";
import { getStoreSession } from "@/lib/session";
import {
  getPortalOrderDetail,
  requestPortalOrderReturn,
} from "@/lib/zoho/portal";

export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    const session = await getStoreSession();
    const order = await getPortalOrderDetail(session, id);
    return NextResponse.json({ order });
  } catch (error) {
    return apiErrorResponse(error, "Failed to load order details.");
  }
}

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const session = await getStoreSession();
    const result = await requestPortalOrderReturn(session, {
      salesorderId: id,
      lineItems: body?.lineItems,
      reason: body?.reason,
    });
    return NextResponse.json({ result });
  } catch (error) {
    return apiErrorResponse(error, "Failed to submit return request.");
  }
}
