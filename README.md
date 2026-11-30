# Zoho Commerce Headless Storefront

**A modern Next.js e-commerce storefront powered by Zoho Commerce India and shadcn/ui.**

Zoho Commerce Headless Storefront is a JavaScript-only full-stack e-commerce application built with the Next.js App Router, React 19, Tailwind CSS v4, Base UI / shadcn/ui, and Zoho Commerce (`zoho.in`). It pairs a clean, responsive storefront UI with live Zoho Commerce inventory, encrypted server-side session state, Zoho SecurePay & COD checkout, and Zoho Storefront Portal customer accounts.

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-000000?style=flat&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.0-149ECA?style=flat&logo=react&logoColor=white)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.3-06B6D4?style=flat&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Zoho Commerce](https://img.shields.io/badge/Zoho_Commerce-India_DC-E42527?style=flat)](https://www.zoho.com/commerce/)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-base--sera-18181B?style=flat)](https://ui.shadcn.com/)

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Documentation Links](#documentation-links)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [1. Install Dependencies](#1-install-dependencies)
  - [2. Configure Environment Variables](#2-configure-environment-variables)
  - [3. Run the Development Server](#3-run-the-development-server)
- [Key Features](#key-features)
- [Application Workflow & Folder Structure](#application-workflow--folder-structure)
- [Configuration Notes](#configuration-notes)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

---

## Architecture Overview

- **Next.js App Router (`src/app/`):** Renders the storefront pages (`/` home, `/products/[id]`, `/search`, `/cart`, `/checkout`, `/checkout/success`, `/checkout/cancel`, `/account`) and hosts server-side Route Handlers under `src/app/api/`.
- **Catalog & Normalization (`src/lib/zoho/catalog.js`, `src/lib/zoho/normalize.js`):** Fetches live products, variants, categories, and store metadata from Zoho Commerce India and normalizes pricing (`INR`), stock levels, and CDN image URLs.
- **Session & Cart State (`src/components/providers/cart-provider.jsx`, `src/lib/session.js`):** Serializes cart updates in React context via a promise queue and persists cart IDs, checkout IDs, CSRF tokens, and portal cookies inside an AES-256-GCM encrypted `httpOnly` cookie (`zc_store_session`).
- **Zoho Commerce Server Integration (`src/lib/zoho/`):** Handles Zoho OAuth token refresh, storefront cart & v2 checkout workflows (Zoho SecurePay online redirect and offline/COD completion), order verification, and customer portal authentication strictly on the server.

---

## Documentation Links

- [Next.js App Router Documentation](https://nextjs.org/docs/app)
- [Tailwind CSS v4 Documentation](https://tailwindcss.com/docs)
- [Zoho Commerce API Documentation](https://www.zoho.com/commerce/api/)
- [shadcn/ui Documentation](https://ui.shadcn.com/docs)

---

## Getting Started

### Prerequisites

- **Node.js** `20+`
- **npm** (this repository uses `package-lock.json`)
- A **Zoho Commerce (India DC — `zoho.in`)** store with published products
- A **Zoho OAuth (`accounts.zoho.in`)** refresh token scoped to `ZohoCommerce.items.READ` and `ZohoCommerce.salesorders.READ`

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Populate `.env.local` with your store configuration:

```env
ZOHO_ORG_ID=your_zoho_organization_id
ZOHO_STORE_ID=your_zoho_store_id
ZOHO_STORE_DOMAIN=yourstore.zohostore.in
ZOHO_CURRENCY=INR
ZOHO_ACCOUNTS_BASE_URL=https://accounts.zoho.in
ZOHO_COMMERCE_BASE_URL=https://commerce.zoho.in
ZOHO_REFRESH_TOKEN=your_zoho_refresh_token
NEXT_PUBLIC_SITE_URL=Your-site-URL
```

| Variable | Required | Scope | Description |
| --- | --- | --- | --- |
| `ZOHO_ORG_ID` | Yes | Server-only | Zoho Commerce organization ID. |
| `ZOHO_STORE_ID` | Recommended | Server-only | Zoho Commerce store ID. |
| `ZOHO_STORE_DOMAIN` | Yes | Server-only | Published Zoho Commerce storefront domain (e.g. `yourstore.zohostore.in`, without protocol). |
| `ZOHO_CURRENCY` | No | Server-only | Store currency code (defaults to `INR`). |
| `ZOHO_ACCOUNTS_BASE_URL` | No | Server-only | Zoho OAuth base URL (defaults to `https://accounts.zoho.in`). |
| `ZOHO_COMMERCE_BASE_URL` | No | Server-only | Zoho Commerce base URL (defaults to `https://commerce.zoho.in`). |
| `ZOHO_REFRESH_TOKEN` | Yes | Server-only | Zoho OAuth 2.0 refresh token (`ZohoCommerce.items.READ,ZohoCommerce.salesorders.READ`). |
| `ZOHO_FEATURED_COLLECTION_IDS` | No | Server-only | Optional comma-separated collection IDs if using `/collections`. |
| `SESSION_SECRET` | No | Server-only | Optional secret (16+ chars) to encrypt `zc_store_session`; auto-generated in memory if omitted (recommended for production persistence across restarts). |
| `NEXT_PUBLIC_SITE_URL` | No | Public | Public application origin (defaults to `Your-site-URL` / `http://localhost:3000`). Contains no secrets. |

### 3. Run the Development Server

Start the local development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser and verify configuration health at `/api/health`.

For production verification:

```bash
npm run lint
npm run build
npm run start
```

---

## Key Features

### Storefront & Discovery
- **Homepage (`/`):** Clean store hero banner and full `Products` showcase displaying all published Zoho Commerce products with live stock badges, secondary image hover transitions, and quick-add support.
- **Product Detail Pages (`/products/[id]`):** Multi-image gallery (`ProductGallery`), variant/option selector (`ToggleGroup`) with color swatches, stock availability, quantity stepper, details accordion, and category-matched `You May Also Like` recommendations.
- **Catalog Search (`/search`):** Search dialog accessible from the sticky header and dedicated `/search` results view with category, stock, price range, and sort filters.

### Shopping Bag & Cart Sync
- **Slide-Over Bag (`CartDrawer`) & Full Cart (`/cart`):** Accessible from the sticky header (`Header`), featuring live item counts, quantity steppers bounded by Zoho stock and maximum order limits, item removal, and subtotal display.
- **Serialized Mutations (`CartProvider`):** Queues cart updates sequentially so concurrent actions never race on encrypted session cookies.

### Checkout & Order Confirmation
- **Multi-Step Checkout (`/checkout`):** Validated contact and shipping address form with Zoho country/state hydration, delivery method selection, promotional coupon application, online **Zoho SecurePay** gateway redirect, and offline/COD order completion.
- **Order Return Views (`/checkout/success`, `/checkout/cancel`):** Server-side order verification (`verifyOrderById`) and automatic session cart cleanup (`ClearCartOnSuccess`) after completed orders.

### Customer Account & Portal
- **Account & Orders (`/account`, `/account/login`, `/account/signup`, `/account/orders/[id]`):** Integrates with Zoho Storefront Portal for customer sign-in, registration, profile details, and order history.

---

## Application Workflow & Folder Structure

### Checkout & Order Flow

1. User adds products to the bag from the homepage (`/`) or product detail page (`/products/[id]`) and opens `/checkout`.
2. User submits contact and shipping details; Zoho Commerce calculates available shipping options and updates totals.
3. User optionally applies a coupon code and selects either an online payment method or an offline/COD method.
4. For online payments, the browser redirects to Zoho's hosted **Zoho SecurePay** checkout page; for offline/COD orders, the order is completed directly and routed to `/checkout/success`.
5. On order verification, the active cart and checkout session IDs are cleared from the encrypted `zc_store_session` cookie.

### Project Structure

```text
├── .env.example                          # Zoho Commerce environment variable template
├── components.json                       # shadcn/ui configuration (base-sera, stone, JSX)
├── eslint.config.mjs                     # ESLint configuration (eslint-config-next)
├── jsconfig.json                         # Path alias (@/* -> ./src/*)
├── next.config.mjs                       # Next.js image remotePatterns for Zoho domains
├── package.json                          # Scripts and dependencies (npm)
├── postcss.config.mjs                    # PostCSS configuration (@tailwindcss/postcss)
└── src/
    ├── app/
    │   ├── account/                      # Customer portal account, login, signup, and order details
    │   ├── api/                          # Server Route Handlers (health, catalog, cart, checkout, account)
    │   ├── cart/page.js                  # Full shopping bag page
    │   ├── categories/[id]/page.js       # Category listing page
    │   ├── checkout/                     # Checkout flow + success & cancel return pages
    │   ├── collections/                  # Collections index & collection detail pages
    │   ├── products/                     # Catalogue index and [id] detail pages
    │   ├── search/page.js                # Catalog search page
    │   ├── error.js                      # Root error boundary
    │   ├── globals.css                   # Tailwind v4 theme & storefront tokens
    │   ├── layout.js                     # Root layout, Geist fonts, CartProvider
    │   ├── loading.js                    # Root loading skeleton
    │   ├── not-found.js                  # Storefront 404 page
    │   └── page.js                       # Storefront homepage (hero + all products)
    ├── components/
    │   ├── cart/                         # Slide-over CartDrawer
    │   ├── catalog/                      # ProductCard, Gallery, Details, Filters, CollectionCard
    │   ├── checkout/                     # ClearCartOnSuccess session cleanup
    │   ├── layout/                       # Header & Footer
    │   ├── providers/                    # CartProvider (serialized cart context)
    │   ├── shared/                       # PriceDisplay, StockBadge, StateViews
    │   └── ui/                           # shadcn/ui primitives (@base-ui/react)
    └── lib/
        ├── zoho/                         # Server-side Zoho OAuth, catalog, cart, checkout, portal, normalizers
        ├── api-response.js               # Standardized JSON error responses
        ├── env.js                        # Server environment reader & config validation
        ├── format.js                     # INR currency formatter, HTML stripper, discount helper
        ├── session.js                    # AES-256-GCM httpOnly cookie encryption/decryption
        └── utils.js                      # Utility exports (cn)
```

---

## Configuration Notes

- **Styling & Theme Tokens:** Design tokens and surface utilities (`storefront-container`, `storefront-surface-hero`, `storefront-shadow-card`, dark mode variables) live in `src/app/globals.css` and integrate with `components.json` (`base-sera` preset, `stone` base color).
- **Zoho Image Domains:** `next.config.mjs` allows remote images from `*.zohoecommerce.in`, `*.zohoecommerce.com`, `*.zohostore.com`, `*.zohostore.in`, `*.zohostatic.com`, `*.zohostatic.in`, `commerce.zoho.in`, and `commerce.zoho.com`, with `unoptimized` set on storefront product images for custom Zoho store domains.
- **Optional Collections:** `ZOHO_FEATURED_COLLECTION_IDS` can hold comma-separated Zoho Commerce collection IDs when using the `/collections` route.

---

## Deployment

This application can be deployed using Zoho Catalyst. Depending on the application architecture, you can choose one of the following deployment approaches.

### 1. Deploy using Zoho Catalyst Slate

For the current Next.js application, Zoho Catalyst Slate can be used to deploy the complete project directly from a GitHub repository.

**Steps:**

1. Push the project source code to a GitHub repository.
2. Log in to the [Zoho Catalyst Console](https://console.catalyst.zoho.in/).
3. Open your Catalyst project and navigate to Slate.
4. Choose the option to deploy from a GitHub repository.
5. Connect your repository and configure the application settings.
6. Select the appropriate Next.js runtime and configure the build and start commands:
   - Build: `npm run build`
   - Start: `npm run start`
7. Add the required environment variables through the deployment settings.
8. Start the deployment and monitor the build logs.
9. Once deployment is successful, access the application through the generated deployment URL.

### 2. Deploy using Zoho Catalyst AppSail (Separate Backend Architecture)

If you choose to separate the frontend and backend into independent applications, Zoho Catalyst AppSail can be used to deploy the backend as a standalone service.

**Steps:**

1. Separate the backend APIs and business logic from the frontend application.
2. Prepare the backend as an independently runnable application.
3. Configure the required runtime, dependencies, and startup command.
4. Install and configure the Zoho Catalyst CLI.
5. Initialize or associate the backend with your Catalyst project.
6. Configure the AppSail service and required environment variables.
7. Deploy the backend using the supported AppSail deployment workflow.
8. Obtain the deployed backend API URL.
9. Configure the frontend to communicate with the deployed backend.
10. Update CORS settings and production environment variables as required.

**Important:** Keep OAuth tokens, session secrets, and other sensitive configuration values in environment variables. Never commit secret credentials to your GitHub repository.

For additional information, refer to the [Zoho Catalyst Documentation](https://docs.catalyst.zoho.com/).

---

## Troubleshooting

- **`Zoho Commerce Configuration Required` or `ZOHO_CONFIG_MISSING` (`503`):**
  Open `/api/health` in your browser to see which configuration values are missing. Ensure `ZOHO_ORG_ID`, `ZOHO_STORE_DOMAIN`, and `ZOHO_REFRESH_TOKEN` are set in `.env.local`, then restart `npm run dev`.
- **`ZOHO_OAUTH_REFRESH_FAILED` (`401` / `502`):**
  Verify that your Zoho OAuth refresh token was generated on the **India data center (`accounts.zoho.in`)** with scopes `ZohoCommerce.items.READ,ZohoCommerce.salesorders.READ`.
- **Session not persisting across server restarts:**
  If `SESSION_SECRET` is omitted, an in-memory key is generated per server process, so restarting the server invalidates prior cookies. Set a static `SESSION_SECRET` (16+ characters) in `.env.local` for persistent sessions across restarts, and note that production (`NODE_ENV=production`) sets `secure: true` on `zc_store_session`, requiring HTTPS.
- **`next build` fails to download Google Fonts (`Geist` / `Geist Mono`):**
  `src/app/layout.js` loads `Geist` and `Geist_Mono` via `next/font/google`. Make sure the build environment has outbound HTTPS access to `fonts.googleapis.com`.
