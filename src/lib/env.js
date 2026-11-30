/**
 * Server-only Zoho Commerce & application configuration helpers.
 * Never import this file from Client Components.
 */

export function getServerEnv() {
  const accountsBaseUrl = (
    process.env.ZOHO_ACCOUNTS_BASE_URL || "https://accounts.zoho.in"
  ).replace(/\/+$/, "");

  const commerceBaseUrl = (
    process.env.ZOHO_COMMERCE_BASE_URL || "https://commerce.zoho.in"
  ).replace(/\/+$/, "");

  const featuredCollectionIds = (process.env.ZOHO_FEATURED_COLLECTION_IDS || "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  return {
    orgId: (process.env.ZOHO_ORG_ID || "").trim(),
    storeId: (process.env.ZOHO_STORE_ID || "").trim(),
    storeDomain: (process.env.ZOHO_STORE_DOMAIN || "")
      .trim()
      .replace(/^https?:\/\//i, "")
      .replace(/\/+$/, ""),
    currency: (process.env.ZOHO_CURRENCY || "INR").trim().toUpperCase(),
    accountsBaseUrl,
    commerceBaseUrl,
    clientId: (process.env.ZOHO_CLIENT_ID || "").trim(),
    clientSecret: (process.env.ZOHO_CLIENT_SECRET || "").trim(),
    refreshToken: (process.env.ZOHO_REFRESH_TOKEN || "").trim(),
    featuredCollectionIds,
    sessionSecret: (process.env.SESSION_SECRET || "").trim(),
    siteUrl: (
      process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
    ).replace(/\/+$/, ""),
  };
}

export function getConfigStatus() {
  const env = getServerEnv();
  const missingAdmin = [];
  if (!env.orgId) missingAdmin.push("ZOHO_ORG_ID");
  if (!env.clientId) missingAdmin.push("ZOHO_CLIENT_ID");
  if (!env.clientSecret) missingAdmin.push("ZOHO_CLIENT_SECRET");
  if (!env.refreshToken) missingAdmin.push("ZOHO_REFRESH_TOKEN");

  const missingStorefront = [];
  if (!env.storeDomain) missingStorefront.push("ZOHO_STORE_DOMAIN");

  const missingSession = [];
  if (!env.sessionSecret || env.sessionSecret.length < 16) {
    missingSession.push("SESSION_SECRET");
  }

  return {
    hasAdminOAuth: missingAdmin.length === 0,
    hasStorefrontDomain: missingStorefront.length === 0,
    hasSessionSecret: missingSession.length === 0,
    missingAdmin,
    missingStorefront,
    missingSession,
    orgId: env.orgId || null,
    storeId: env.storeId || null,
    currency: env.currency,
  };
}
