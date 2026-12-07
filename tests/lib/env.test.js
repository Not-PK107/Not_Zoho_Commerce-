import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getConfigStatus, getServerEnv } from "@/lib/env";

const ENV_KEYS = [
  "ZOHO_ORG_ID",
  "ZOHO_STORE_DOMAIN",
  "ZOHO_CURRENCY",
  "ZOHO_ACCOUNTS_BASE_URL",
  "ZOHO_COMMERCE_BASE_URL",
  "ZOHO_CDN_ASSET_BASE",
  "ZOHO_CLIENT_ID",
  "ZOHO_CLIENT_SECRET",
  "ZOHO_REFRESH_TOKEN",
  "SESSION_SECRET",
];

describe("env helpers", () => {
  const savedEnv = {};

  beforeEach(() => {
    for (const key of ENV_KEYS) {
      savedEnv[key] = process.env[key];
      delete process.env[key];
    }
  });

  afterEach(() => {
    for (const key of ENV_KEYS) {
      if (savedEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = savedEnv[key];
      }
    }
  });

  it("returns expected defaults when env variables are unset", () => {
    const env = getServerEnv();
    expect(env).toEqual({
      orgId: "",
      storeDomain: "",
      currency: "INR",
      accountsBaseUrl: "https://accounts.zoho.in",
      commerceBaseUrl: "https://commerce.zoho.in",
      cdnAssetBase: "",
      clientId: "",
      clientSecret: "",
      refreshToken: "",
      sessionSecret: "",
    });
  });

  it("sanitizes domains, URLs, whitespace, and currency casing", () => {
    process.env.ZOHO_ORG_ID = "  60012345  ";
    process.env.ZOHO_STORE_DOMAIN = "  https://shop.example.com/// ";
    process.env.ZOHO_CURRENCY = " usd ";
    process.env.ZOHO_ACCOUNTS_BASE_URL = "https://accounts.zoho.com///";
    process.env.ZOHO_COMMERCE_BASE_URL = "https://commerce.zoho.com/";
    process.env.ZOHO_CDN_ASSET_BASE = " https://cdn.zoho.com/60012345/ ";
    process.env.ZOHO_CLIENT_ID = " cid ";
    process.env.ZOHO_CLIENT_SECRET = " csec ";
    process.env.ZOHO_REFRESH_TOKEN = " rtok ";
    process.env.SESSION_SECRET = " 0123456789abcdef ";

    const env = getServerEnv();
    expect(env.orgId).toBe("60012345");
    expect(env.storeDomain).toBe("shop.example.com");
    expect(env.currency).toBe("USD");
    expect(env.accountsBaseUrl).toBe("https://accounts.zoho.com");
    expect(env.commerceBaseUrl).toBe("https://commerce.zoho.com");
    expect(env.cdnAssetBase).toBe("https://cdn.zoho.com/60012345");
    expect(env.clientId).toBe("cid");
    expect(env.clientSecret).toBe("csec");
    expect(env.refreshToken).toBe("rtok");
    expect(env.sessionSecret).toBe("0123456789abcdef");
  });

  it("reports missing admin/storefront config and short session secrets", () => {
    process.env.SESSION_SECRET = "short-secret";
    const status = getConfigStatus();
    expect(status).toEqual({
      hasAdminOAuth: false,
      hasStorefrontDomain: false,
      hasSessionSecret: true,
      hasConfiguredSessionSecret: false,
      missingAdmin: [
        "ZOHO_ORG_ID",
        "ZOHO_CLIENT_ID",
        "ZOHO_CLIENT_SECRET",
        "ZOHO_REFRESH_TOKEN",
      ],
      missingStorefront: ["ZOHO_STORE_DOMAIN"],
      missingSession: [],
      orgId: null,
      currency: "INR",
    });
  });

  it("reports full readiness when all credentials and >=16 char secret are set", () => {
    process.env.ZOHO_ORG_ID = "org-1";
    process.env.ZOHO_CLIENT_ID = "id-1";
    process.env.ZOHO_CLIENT_SECRET = "sec-1";
    process.env.ZOHO_REFRESH_TOKEN = "ref-1";
    process.env.ZOHO_STORE_DOMAIN = "http://mystore.zohocommerce.in/";
    process.env.SESSION_SECRET = "1234567890123456";

    const status = getConfigStatus();
    expect(status.hasAdminOAuth).toBe(true);
    expect(status.hasStorefrontDomain).toBe(true);
    expect(status.hasConfiguredSessionSecret).toBe(true);
    expect(status.missingAdmin).toEqual([]);
    expect(status.missingStorefront).toEqual([]);
    expect(status.orgId).toBe("org-1");
  });
});
