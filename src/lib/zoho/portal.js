import { resolveStoreDomain, zohoPortalFetch, ZohoApiError } from "@/lib/zoho/client";

/**
 * Returns Zoho Storefront Portal authentication URLs (`/signin`, `/signup`, `/forgotpassword`, `/signout`).
 */
export async function getPortalUrls(returnPath = "/account") {
  const storeDomain = await resolveStoreDomain();
  const base = `https://${storeDomain}`;
  return {
    storeDomain,
    signinUrl: `${base}/signin?uri=${encodeURIComponent(returnPath)}`,
    signupUrl: `${base}/signup`,
    forgotPasswordUrl: `${base}/forgotpassword`,
    logoutUrl: `${base}/signout?logout=true`,
  };
}

export async function getCurrentPortalUser(session = {}) {
  if (!session.portalCookies?.iamadt || !session.portalCookies?.iambdt) {
    return { authenticated: false, user: null };
  }

  try {
    const data = await zohoPortalFetch(
      "/portaluser/getCurrentPortalUser",
      session.portalCookies
    );
    return {
      authenticated: Boolean(data?.current_user?.user),
      user: data?.current_user || null,
    };
  } catch {
    return { authenticated: false, user: null };
  }
}

export async function getPortalOrders(session = {}, filterDate = "") {
  if (!session.portalCookies?.iamadt || !session.portalCookies?.iambdt) {
    throw new ZohoApiError("Sign in through Zoho Storefront Portal to view your orders.", {
      status: 401,
      code: "PORTAL_UNAUTHENTICATED",
    });
  }

  const query = filterDate ? `?filterDate=${encodeURIComponent(filterDate)}` : "";
  const data = await zohoPortalFetch(
    `/portaluser/orders${query}`,
    session.portalCookies
  );

  return data?.salesorders || data?.orders || [];
}

export async function getPortalOrderDetail(session = {}, orderId) {
  if (!session.portalCookies?.iamadt || !session.portalCookies?.iambdt) {
    throw new ZohoApiError("Sign in through Zoho Storefront Portal to view order details.", {
      status: 401,
      code: "PORTAL_UNAUTHENTICATED",
    });
  }

  const data = await zohoPortalFetch(
    `/portaluser/orders/${encodeURIComponent(orderId)}`,
    session.portalCookies
  );

  return data?.salesorder || data?.order || data;
}

export async function requestPortalOrderReturn(
  session = {},
  { salesorderId, lineItems, reason }
) {
  if (!salesorderId || !Array.isArray(lineItems) || lineItems.length === 0) {
    throw new ZohoApiError("salesorderId and lineItems are required.", {
      status: 400,
      code: "INVALID_INPUT",
    });
  }

  return zohoPortalFetch("/portaluser/orders/returns", session.portalCookies, {
    method: "POST",
    body: {
      salesorder_id: String(salesorderId),
      line_items: lineItems,
      reason: String(reason || "Customer return request"),
    },
  });
}

export async function updatePortalAddress(session = {}, addressId, payload) {
  return zohoPortalFetch(
    `/portaluser/address/${encodeURIComponent(addressId)}`,
    session.portalCookies,
    {
      method: "POST",
      body: payload,
    }
  );
}

export async function setDefaultPortalAddress(session = {}, addressId) {
  return zohoPortalFetch(
    `/portaluser/address/${encodeURIComponent(addressId)}/default`,
    session.portalCookies,
    { method: "POST" }
  );
}
