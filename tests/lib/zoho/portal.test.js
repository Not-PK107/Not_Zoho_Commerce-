import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/zoho/client", async () => {
  const actual = await vi.importActual("@/lib/zoho/client");
  return {
    ...actual,
    resolveStoreDomain: vi.fn(),
    zohoPortalFetch: vi.fn(),
  };
});

import { resolveStoreDomain, zohoPortalFetch } from "@/lib/zoho/client";
import {
  getCurrentPortalUser,
  getPortalOrderDetail,
  getPortalOrders,
  getPortalUrls,
  requestPortalOrderReturn,
} from "@/lib/zoho/portal";

describe("Zoho portal service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resolveStoreDomain.mockResolvedValue("shop.zoho.in");
  });

  it("getPortalUrls builds encoded storefront portal URLs", async () => {
    const urls = await getPortalUrls("/account/orders?tab=all");
    expect(urls).toEqual({
      storeDomain: "shop.zoho.in",
      signinUrl:
        "https://shop.zoho.in/signin?uri=%2Faccount%2Forders%3Ftab%3Dall",
      signupUrl: "https://shop.zoho.in/signup",
      forgotPasswordUrl: "https://shop.zoho.in/forgotpassword",
      logoutUrl: "https://shop.zoho.in/signout?logout=true",
    });
  });

  it("getCurrentPortalUser handles missing cookies, valid user, and errors", async () => {
    expect(await getCurrentPortalUser({})).toEqual({
      authenticated: false,
      user: null,
    });
    expect(zohoPortalFetch).not.toHaveBeenCalled();

    zohoPortalFetch.mockResolvedValueOnce({
      current_user: { user: { email: "a@b.com" } },
    });
    expect(
      await getCurrentPortalUser({ portalCookies: { iamadt: "1", iambdt: "2" } })
    ).toEqual({
      authenticated: true,
      user: { user: { email: "a@b.com" } },
    });

    zohoPortalFetch.mockRejectedValueOnce(new Error("401"));
    expect(
      await getCurrentPortalUser({ portalCookies: { iamadt: "1", iambdt: "2" } })
    ).toEqual({ authenticated: false, user: null });
  });

  it("getPortalOrders and getPortalOrderDetail require auth and fetch data", async () => {
    await expect(getPortalOrders({})).rejects.toMatchObject({
      status: 401,
      code: "PORTAL_UNAUTHENTICATED",
    });
    await expect(getPortalOrderDetail({}, "so1")).rejects.toMatchObject({
      status: 401,
      code: "PORTAL_UNAUTHENTICATED",
    });

    const session = { portalCookies: { iamadt: "a", iambdt: "b" } };
    zohoPortalFetch.mockResolvedValueOnce({ salesorders: [{ salesorder_id: "1" }] });
    const orders = await getPortalOrders(session, "last_30_days");
    expect(zohoPortalFetch).toHaveBeenCalledWith(
      "/portaluser/orders?filterDate=last_30_days",
      session.portalCookies
    );
    expect(orders).toHaveLength(1);

    zohoPortalFetch.mockResolvedValueOnce({ salesorder: { salesorder_id: "1" } });
    expect(await getPortalOrderDetail(session, "1")).toEqual({
      salesorder_id: "1",
    });
  });

  it("requestPortalOrderReturn validates inputs and sends POST body", async () => {
    const session = { portalCookies: { iamadt: "a", iambdt: "b" } };
    await expect(
      requestPortalOrderReturn(session, { salesorderId: "", lineItems: [] })
    ).rejects.toMatchObject({ status: 400, code: "INVALID_INPUT" });

    zohoPortalFetch.mockResolvedValueOnce({ status: "submitted" });
    const res = await requestPortalOrderReturn(session, {
      salesorderId: "so9",
      lineItems: [{ line_item_id: "li1", quantity: 1 }],
    });
    expect(res).toEqual({ status: "submitted" });
    expect(zohoPortalFetch).toHaveBeenCalledWith(
      "/portaluser/orders/returns",
      session.portalCookies,
      {
        method: "POST",
        body: {
          salesorder_id: "so9",
          line_items: [{ line_item_id: "li1", quantity: 1 }],
          reason: "Customer return request",
        },
      }
    );
  });
});
