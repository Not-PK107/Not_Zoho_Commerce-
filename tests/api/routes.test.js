import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/env", () => ({
  getConfigStatus: vi.fn(),
}));

vi.mock("@/lib/session", () => ({
  getStoreSession: vi.fn(),
  applyStoreSessionCookie: vi.fn((response, sessionData) => {
    response.cookies.set("zc_store_session", JSON.stringify(sessionData), {
      httpOnly: true,
      path: "/",
    });
  }),
}));

vi.mock("@/lib/zoho/cart", () => ({
  getCart: vi.fn(),
  addToCart: vi.fn(),
  updateCartItem: vi.fn(),
  removeCartItem: vi.fn(),
}));

vi.mock("@/lib/zoho/catalog", () => ({
  listCatalogProducts: vi.fn(),
  getProductById: vi.fn(),
  listCategories: vi.fn(),
  getCollectionById: vi.fn(),
}));

vi.mock("@/lib/zoho/checkout", () => ({
  getCheckout: vi.fn(),
  saveCheckoutAddress: vi.fn(),
  selectShippingMethod: vi.fn(),
  applyCheckoutCoupon: vi.fn(),
  startDirectPaymentGateway: vi.fn(),
  processOfflinePayment: vi.fn(),
  verifyOrderById: vi.fn(),
}));

vi.mock("@/lib/zoho/portal", () => ({
  getPortalUrls: vi.fn(),
  getCurrentPortalUser: vi.fn(),
  getPortalOrders: vi.fn(),
  getPortalOrderDetail: vi.fn(),
  requestPortalOrderReturn: vi.fn(),
}));

import { getConfigStatus } from "@/lib/env";
import { applyStoreSessionCookie, getStoreSession } from "@/lib/session";
import {
  addToCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from "@/lib/zoho/cart";
import {
  getCollectionById,
  getProductById,
  listCatalogProducts,
  listCategories,
} from "@/lib/zoho/catalog";
import {
  applyCheckoutCoupon,
  getCheckout,
  processOfflinePayment,
  saveCheckoutAddress,
  selectShippingMethod,
  startDirectPaymentGateway,
  verifyOrderById,
} from "@/lib/zoho/checkout";
import { ZohoApiError } from "@/lib/zoho/client";
import {
  getCurrentPortalUser,
  getPortalOrderDetail,
  getPortalOrders,
  getPortalUrls,
  requestPortalOrderReturn,
} from "@/lib/zoho/portal";

import { GET as healthGet } from "@/app/api/health/route";
import {
  DELETE as cartDelete,
  GET as cartGet,
  POST as cartPost,
  PUT as cartPut,
} from "@/app/api/cart/route";
import { GET as productsGet } from "@/app/api/catalog/products/route";
import { GET as productDetailGet } from "@/app/api/catalog/products/[id]/route";
import { GET as categoriesGet } from "@/app/api/catalog/categories/route";
import { GET as collectionGet } from "@/app/api/catalog/collections/[id]/route";
import { GET as checkoutGet } from "@/app/api/checkout/route";
import { POST as checkoutAddressPost } from "@/app/api/checkout/address/route";
import { POST as checkoutShippingPost } from "@/app/api/checkout/shipping/route";
import { POST as checkoutCouponPost } from "@/app/api/checkout/coupon/route";
import { POST as checkoutPayPost } from "@/app/api/checkout/pay/route";
import { POST as checkoutOfflinePost } from "@/app/api/checkout/offline/route";
import { GET as verifyOrderGet } from "@/app/api/checkout/verify-order/route";
import {
  DELETE as accountSessionDelete,
  GET as accountSessionGet,
  POST as accountSessionPost,
} from "@/app/api/account/session/route";
import { GET as accountOrdersGet } from "@/app/api/account/orders/route";
import {
  GET as accountOrderDetailGet,
  POST as accountOrderReturnPost,
} from "@/app/api/account/orders/[id]/route";

function jsonReq(url, method = "POST", body = {}) {
  return new Request(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("Next.js API route handlers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getStoreSession.mockResolvedValue({ cartId: "c1" });
  });

  it("GET /api/health reports minimal readiness checks without leaking secrets", async () => {
    getConfigStatus.mockReturnValueOnce({
      hasAdminOAuth: true,
      hasStorefrontDomain: true,
      hasSessionSecret: true,
      hasConfiguredSessionSecret: true,
      currency: "INR",
      orgId: "secret-org",
      missingAdmin: [],
    });
    const res1 = await healthGet();
    expect(res1.status).toBe(200);
    const body1 = await res1.json();
    expect(body1).toEqual({
      ok: true,
      checks: {
        adminOAuth: true,
        storefrontDomain: true,
        sessionSecretConfigured: true,
      },
      currency: "INR",
    });
    expect(body1.config).toBeUndefined();

    getConfigStatus.mockReturnValueOnce({
      hasAdminOAuth: false,
      hasStorefrontDomain: true,
      hasSessionSecret: true,
      hasConfiguredSessionSecret: false,
      currency: "INR",
    });
    const res2 = await healthGet();
    expect((await res2.json()).ok).toBe(false);
  });

  it("Cart routes handle GET, POST, PUT, DELETE, session cookie updates, and invalid JSON/errors", async () => {
    getCart.mockResolvedValueOnce({
      cart: { cartId: "c1", items: [] },
      sessionUpdates: null,
    });
    const getRes = await cartGet();
    expect(getRes.status).toBe(200);
    expect(applyStoreSessionCookie).not.toHaveBeenCalled();

    addToCart.mockResolvedValueOnce({
      cart: { cartId: "c1", count: 2 },
      message: "Added",
      sessionUpdates: { cartId: "c1" },
    });
    const postRes = await cartPost(
      jsonReq("http://localhost/api/cart", "POST", { productVariantId: "v1" })
    );
    expect(postRes.status).toBe(200);
    expect(addToCart).toHaveBeenCalledWith(
      { cartId: "c1" },
      { productVariantId: "v1", quantity: 1, customFields: undefined }
    );
    expect(applyStoreSessionCookie).toHaveBeenCalledTimes(1);

    updateCartItem.mockResolvedValueOnce({
      cart: { cartId: "c1", count: 3 },
      message: "Updated",
      sessionUpdates: { cartId: "c1" },
    });
    const putRes = await cartPut(
      jsonReq("http://localhost/api/cart", "PUT", {
        productVariantId: "v1",
        quantity: 3,
      })
    );
    expect(putRes.status).toBe(200);

    removeCartItem.mockRejectedValueOnce(
      new ZohoApiError("Expired", {
        status: 400,
        code: "253916",
        clearedSession: { cartId: null },
      })
    );
    const delRes = await cartDelete(
      jsonReq("http://localhost/api/cart", "DELETE", { productVariantId: "v1" })
    );
    expect(delRes.status).toBe(400);
    expect(await delRes.json()).toEqual({
      error: { message: "Expired", code: "253916", isConfigError: false },
    });
    // Error response also applies clearedSession cookie
    expect(applyStoreSessionCookie).toHaveBeenCalledWith(expect.anything(), {
      cartId: null,
    });
  });

  it("Catalog routes parse query params, dynamic params, and propagate errors", async () => {
    listCatalogProducts.mockResolvedValueOnce({ products: [], pagination: {} });
    const prodRes = await productsGet(
      new Request(
        "http://localhost/api/catalog/products?search=mug&categoryId=10&sort=price_asc&inStockOnly=true&minPrice=100&maxPrice=500&page=2&perPage=12"
      )
    );
    expect(prodRes.status).toBe(200);
    expect(listCatalogProducts).toHaveBeenCalledWith({
      search: "mug",
      categoryId: "10",
      sort: "price_asc",
      inStockOnly: true,
      minPrice: "100",
      maxPrice: "500",
      page: 2,
      perPage: 12,
    });

    getProductById.mockResolvedValueOnce({ productId: "p9" });
    const detailRes = await productDetailGet(new Request("http://localhost"), {
      params: Promise.resolve({ id: "p9" }),
    });
    expect(detailRes.status).toBe(200);
    expect(await detailRes.json()).toEqual({ product: { productId: "p9" } });

    listCategories.mockResolvedValueOnce([{ categoryId: "1" }]);
    const catRes = await categoriesGet();
    expect(await catRes.json()).toEqual({ categories: [{ categoryId: "1" }] });

    getCollectionById.mockRejectedValueOnce(
      new ZohoApiError("Not found", { status: 404, code: "NOT_FOUND" })
    );
    const colRes = await collectionGet(new Request("http://localhost"), {
      params: Promise.resolve({ id: "missing" }),
    });
    expect(colRes.status).toBe(404);
  });

  it("Checkout routes forward inputs, handle aliases, and verify orders", async () => {
    getCheckout.mockResolvedValueOnce({
      checkout: { checkoutId: "chk_1", paymentUrl: "https://pay.in/1" },
      sessionUpdates: { cartId: "chk_1", checkoutId: "chk_1" },
    });
    const chkGet = await checkoutGet(
      new Request("http://localhost/api/checkout?checkoutId=chk_1")
    );
    expect(await chkGet.json()).toEqual({
      checkout: { checkoutId: "chk_1", paymentUrl: "https://pay.in/1" },
      paymentUrl: "https://pay.in/1",
    });

    saveCheckoutAddress.mockResolvedValueOnce({
      checkout: { checkoutId: "chk_1" },
      sessionUpdates: { checkoutId: "chk_1" },
    });
    const addrRes = await checkoutAddressPost(
      jsonReq("http://localhost/api/checkout/address", "POST", {
        checkoutId: "chk_1",
        firstName: "A",
      })
    );
    expect(addrRes.status).toBe(200);

    // shipping route accepts shippingId alias
    selectShippingMethod.mockResolvedValueOnce({
      checkout: { checkoutId: "chk_1" },
      sessionUpdates: { checkoutId: "chk_1" },
    });
    await checkoutShippingPost(
      jsonReq("http://localhost/api/checkout/shipping", "POST", {
        checkoutId: "chk_1",
        shippingId: "ship_2",
      })
    );
    expect(selectShippingMethod).toHaveBeenCalledWith(
      { cartId: "c1" },
      "chk_1",
      "ship_2"
    );

    applyCheckoutCoupon.mockResolvedValueOnce({
      checkout: { checkoutId: "chk_1" },
      sessionUpdates: { checkoutId: "chk_1" },
    });
    const couponRes = await checkoutCouponPost(
      jsonReq("http://localhost/api/checkout/coupon", "POST", {
        checkoutId: "chk_1",
        couponCode: "OFF10",
      })
    );
    expect(couponRes.status).toBe(200);

    startDirectPaymentGateway.mockResolvedValueOnce({
      checkout: { checkoutId: "chk_1" },
      paymentUrl: "https://pay.in/go",
      sessionUpdates: { checkoutId: "chk_1" },
    });
    const payRes = await checkoutPayPost(
      jsonReq("http://localhost/api/checkout/pay", "POST", {
        checkoutId: "chk_1",
      })
    );
    expect((await payRes.json()).paymentUrl).toBe("https://pay.in/go");

    processOfflinePayment.mockResolvedValueOnce({
      result: { ok: true },
      redirectUrl: "/checkout/success",
      sessionUpdates: { cartId: null, checkoutId: null },
    });
    const offRes = await checkoutOfflinePost(
      jsonReq("http://localhost/api/checkout/offline", "POST", {
        checkoutId: "chk_1",
      })
    );
    expect((await offRes.json()).redirectUrl).toBe("/checkout/success");

    // verify-order clears cart/checkout cookies ONLY when verified is true
    applyStoreSessionCookie.mockClear();
    verifyOrderById.mockResolvedValueOnce({ verified: false, reason: "UNVERIFIED" });
    await verifyOrderGet(
      new Request("http://localhost/api/checkout/verify-order?salesorder_id=so1")
    );
    expect(verifyOrderById).toHaveBeenCalledWith("so1", { cartId: "c1" });
    expect(applyStoreSessionCookie).not.toHaveBeenCalled();

    verifyOrderById.mockResolvedValueOnce({
      verified: true,
      order: { salesorderId: "so1" },
    });
    await verifyOrderGet(
      new Request("http://localhost/api/checkout/verify-order?orderId=so1")
    );
    expect(applyStoreSessionCookie).toHaveBeenLastCalledWith(
      expect.anything(),
      { cartId: null, checkoutId: null }
    );
  });

  it("Account routes handle session, signout, orders list, order detail, and returns", async () => {
    getPortalUrls.mockRejectedValueOnce(new Error("no domain"));
    getCurrentPortalUser.mockResolvedValueOnce({ authenticated: false, user: null });
    const sessRes = await accountSessionGet();
    expect(await sessRes.json()).toEqual({
      authenticated: false,
      user: null,
      portalUrls: null,
    });

    // POST /api/account/session validates & stores portalCookies
    const badSess = await accountSessionPost(
      jsonReq("http://localhost/api/account/session", "POST", { iamadt: "only-one" })
    );
    expect(badSess.status).toBe(400);

    getCurrentPortalUser.mockResolvedValueOnce({ authenticated: false, user: null });
    const unauthSess = await accountSessionPost(
      jsonReq("http://localhost/api/account/session", "POST", {
        iamadt: "bad",
        iambdt: "bad",
      })
    );
    expect(unauthSess.status).toBe(401);

    getCurrentPortalUser.mockResolvedValueOnce({
      authenticated: true,
      user: { user: "a@b.com" },
    });
    const okSess = await accountSessionPost(
      jsonReq("http://localhost/api/account/session", "POST", {
        iamadt: "a1",
        iambdt: "b2",
      })
    );
    expect(okSess.status).toBe(200);
    expect(applyStoreSessionCookie).toHaveBeenCalledWith(expect.anything(), {
      cartId: "c1",
      portalCookies: { iamadt: "a1", iambdt: "b2" },
    });

    getStoreSession.mockResolvedValueOnce({
      cartId: "c1",
      portalCookies: { iamadt: "a", iambdt: "b" },
    });
    const delSess = await accountSessionDelete();
    expect(await delSess.json()).toEqual({ authenticated: false, user: null });
    expect(applyStoreSessionCookie).toHaveBeenCalledWith(expect.anything(), {
      cartId: "c1",
      portalCookies: null,
    });

    getPortalOrders.mockResolvedValueOnce([{ salesorder_id: "1" }]);
    const ordersRes = await accountOrdersGet(
      new Request("http://localhost/api/account/orders?filterDate=today")
    );
    expect(await ordersRes.json()).toEqual({ orders: [{ salesorder_id: "1" }] });

    getPortalOrderDetail.mockResolvedValueOnce({ salesorder_id: "o1" });
    const orderDetailRes = await accountOrderDetailGet(
      new Request("http://localhost"),
      { params: Promise.resolve({ id: "o1" }) }
    );
    expect(await orderDetailRes.json()).toEqual({ order: { salesorder_id: "o1" } });

    requestPortalOrderReturn.mockResolvedValueOnce({ status: "ok" });
    const returnRes = await accountOrderReturnPost(
      jsonReq("http://localhost/api/account/orders/o1", "POST", {
        lineItems: [{ line_item_id: "li1", quantity: 1 }],
        reason: "Damaged",
      }),
      { params: Promise.resolve({ id: "o1" }) }
    );
    expect(await returnRes.json()).toEqual({ result: { status: "ok" } });
  });
});
