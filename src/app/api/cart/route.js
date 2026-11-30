import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-response";
import { applyStoreSessionCookie, getStoreSession } from "@/lib/session";
import {
  addToCart,
  getCart,
  getHostedCheckoutRedirectUrl,
  removeCartItem,
  updateCartItem,
} from "@/lib/zoho/cart";

export async function GET() {
  try {
    const session = await getStoreSession();
    const { cart, sessionUpdates } = await getCart(session);
    const hostedCheckoutUrl = cart.checkoutUrl
      ? await getHostedCheckoutRedirectUrl(cart.checkoutUrl).catch(() => null)
      : null;

    const response = NextResponse.json({ cart, hostedCheckoutUrl });
    if (sessionUpdates && process.env.SESSION_SECRET?.length >= 16) {
      applyStoreSessionCookie(response, sessionUpdates);
    }
    return response;
  } catch (error) {
    return apiErrorResponse(error, "Failed to load shopping cart.");
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const session = await getStoreSession();
    const { cart, message, sessionUpdates } = await addToCart(session, {
      productVariantId: body?.productVariantId,
      quantity: body?.quantity ?? 1,
      customFields: body?.customFields,
    });
    const hostedCheckoutUrl = await getHostedCheckoutRedirectUrl(
      cart.checkoutUrl
    ).catch(() => null);

    const response = NextResponse.json({ cart, message, hostedCheckoutUrl });
    applyStoreSessionCookie(response, sessionUpdates);
    return response;
  } catch (error) {
    return apiErrorResponse(error, "Failed to add item to cart.");
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const session = await getStoreSession();
    const { cart, message, sessionUpdates } = await updateCartItem(session, {
      productVariantId: body?.productVariantId,
      quantity: body?.quantity,
    });
    const hostedCheckoutUrl = await getHostedCheckoutRedirectUrl(
      cart.checkoutUrl
    ).catch(() => null);

    const response = NextResponse.json({ cart, message, hostedCheckoutUrl });
    applyStoreSessionCookie(response, sessionUpdates);
    return response;
  } catch (error) {
    return apiErrorResponse(error, "Failed to update cart item.");
  }
}

export async function DELETE(request) {
  try {
    const body = await request.json();
    const session = await getStoreSession();
    const { cart, message, sessionUpdates } = await removeCartItem(session, {
      productVariantId: body?.productVariantId,
    });
    const hostedCheckoutUrl = await getHostedCheckoutRedirectUrl(
      cart.checkoutUrl
    ).catch(() => null);

    const response = NextResponse.json({ cart, message, hostedCheckoutUrl });
    applyStoreSessionCookie(response, sessionUpdates);
    return response;
  } catch (error) {
    return apiErrorResponse(error, "Failed to remove item from cart.");
  }
}
