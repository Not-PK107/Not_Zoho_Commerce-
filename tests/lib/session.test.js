import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookieJar = new Map();

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: (name) => {
      const value = cookieJar.get(name);
      return value !== undefined ? { name, value } : undefined;
    },
  })),
}));

import {
  applyStoreSessionCookie,
  getStoreSession,
} from "@/lib/session";

function createMockResponse() {
  const setCalls = [];
  return {
    setCalls,
    cookies: {
      set(name, value, options) {
        setCalls.push({ name, value, options });
        if (options?.maxAge === 0) {
          cookieJar.delete(name);
        } else {
          cookieJar.set(name, value);
        }
      },
    },
  };
}

describe("session cookie encryption and management", () => {
  const originalSecret = process.env.SESSION_SECRET;
  const originalNodeEnv = process.env.NODE_ENV;

  beforeEach(() => {
    cookieJar.clear();
    process.env.SESSION_SECRET = "test-session-secret-at-least-16-chars";
  });

  afterEach(() => {
    if (originalSecret === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = originalSecret;
    process.env.NODE_ENV = originalNodeEnv;
  });

  it("returns empty object when no session cookie exists", async () => {
    expect(await getStoreSession()).toEqual({});
  });

  it("encrypts and decrypts full session state roundtrip", async () => {
    const response = createMockResponse();
    applyStoreSessionCookie(response, {
      cartId: "cart_123",
      checkoutId: "chk_456",
      zohoCookieHeader: "zcid=abc; csrfc=xyz",
      zohoCsrfToken: "xyz",
      portalCookies: { iamadt: "aa", iambdt: "bb" },
    });

    expect(response.setCalls).toHaveLength(1);
    const call = response.setCalls[0];
    expect(call.name).toBe("zc_store_session");
    expect(call.options).toMatchObject({
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
    expect(call.value.split(".")).toHaveLength(3);

    const decoded = await getStoreSession();
    expect(decoded.cartId).toBe("cart_123");
    expect(decoded.checkoutId).toBe("chk_456");
    expect(decoded.zohoCookieHeader).toBe("zcid=abc; csrfc=xyz");
    expect(decoded.zohoCsrfToken).toBe("xyz");
    expect(decoded.portalCookies).toEqual({ iamadt: "aa", iambdt: "bb" });
    expect(typeof decoded.updatedAt).toBe("number");
  });

  it("normalizes undefined/empty fields to null", async () => {
    const response = createMockResponse();
    applyStoreSessionCookie(response, {});
    const decoded = await getStoreSession();
    expect(decoded).toMatchObject({
      cartId: null,
      checkoutId: null,
      zohoCookieHeader: null,
      zohoCsrfToken: null,
      portalCookies: null,
    });
  });

  it("uses fallback secret when SESSION_SECRET is unset or too short", async () => {
    process.env.SESSION_SECRET = "too-short";
    const response = createMockResponse();
    applyStoreSessionCookie(response, { cartId: "cart_fallback" });

    const decoded = await getStoreSession();
    expect(decoded.cartId).toBe("cart_fallback");
  });

  it("returns empty object for malformed or tampered session tokens", async () => {
    cookieJar.set("zc_store_session", "not-three-parts");
    expect(await getStoreSession()).toEqual({});

    const response = createMockResponse();
    applyStoreSessionCookie(response, { cartId: "cart_tamper" });
    const token = cookieJar.get("zc_store_session");
    const parts = token.split(".");
    // Corrupt ciphertext
    parts[2] = parts[2].slice(0, -2) + "AA";
    cookieJar.set("zc_store_session", parts.join("."));
    expect(await getStoreSession()).toEqual({});

    // Wrong secret
    cookieJar.set("zc_store_session", token);
    process.env.SESSION_SECRET = "completely-different-secret-12345";
    expect(await getStoreSession()).toEqual({});
  });

  it("respects production secure flag and warns once if SESSION_SECRET is short", async () => {
    process.env.NODE_ENV = "production";
    process.env.SESSION_SECRET = "short";
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const response = createMockResponse();
    applyStoreSessionCookie(response, { cartId: "c1" });
    expect(response.setCalls[0].options.secure).toBe(true);
    expect(warnSpy).toHaveBeenCalledTimes(1);
    warnSpy.mockRestore();
  });

  it("bridges same-origin Zoho portal cookies when session.portalCookies is absent", async () => {
    cookieJar.set("_iamadt_client_portalId", "iam_1");
    cookieJar.set("_iambdt_client_portalId", "iamb_2");
    const session = await getStoreSession();
    expect(session.portalCookies).toEqual({
      iamadt: "iam_1",
      iambdt: "iamb_2",
    });
  });
});
