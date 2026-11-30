# Zoho Commerce Headless Storefront

A JavaScript-only Next.js 16 App Router e-commerce storefront backed by **Zoho Commerce (India Data Center — `zoho.in`)** and styled with **Tailwind CSS v4**, **shadcn/ui (Base UI primitives)**, and **Lucide icons**.

All Zoho OAuth token refreshes, catalog queries, real-time variant inventory lookups, cart mutations, checkout steps, and customer portal session cookies run securely through Next.js Server Components and Route Handlers.

![Next.js](https://img.shields.io/badge/Next.js-16.4.6-000000?style=flat&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.3.0-149ECA?style=flat&logo=react&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.3-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-Base_UI-18181B?style=flat)
![JavaScript](https://img.shields.io/badge/JavaScript-ESM-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Zoho Commerce](https://img.shields.io/badge/Zoho_Commerce-India_DC-E42527?style=flat)

---

## Documentation Links

- [Next.js App Router Documentation](https://nextjs.org/docs/app)
- [Tailwind CSS v4 Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com/docs)
- [Base UI React Primitives](https://base-ui.com/react/overview/quick-start)
- [Zoho Commerce API Documentation](https://www.zoho.com/commerce/api/)

## Table of Contents

- [Technology Stack & Overview](#technology-stack--overview)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Local Development & Scripts](#local-development--scripts)
- [Key Features](#key-features)
- [Architecture & Application Workflow](#architecture--application-workflow)
- [Configuration Notes & Optional Features](#configuration-notes--optional-features)
- [Troubleshooting](#troubleshooting)
- [License](#license)

---

## Technology Stack & Overview

| Layer | Technology |
| --- | --- |
| Framework | Next.js `16.4.6` (App Router, Turbopack, JavaScript) |
| UI Library | React `19.3.0` |
| Styling | Tailwind CSS `4.3.3`, `tw-animate-css`, OKLCH theme tokens (`src/app/globals.css`) |
| Component System | shadcn/ui (`base-maia` config, `@base-ui/react`, `class-variance-authority`) |
| Icons & Typography | `lucide-react`, `Geist` & `Geist_Mono` via `next/font/google` |
| Commerce Backend | Zoho Commerce India Admin APIs, Storefront APIs, and Customer Portal |
| Session Security | Node `crypto` AES-256-GCM encrypted `httpOnly` cookie (`zc_store_session`) |
| Package Manager | `npm` (`package-lock.json`) |

---

## Getting Started

### Prerequisites

- **Node.js** 20+ (compatible with Next.js 16) and **npm**
- A **Zoho Commerce (India DC)** store with published products and categories
- A **Zoho OAuth (India — `accounts.zoho.in`)** refresh token scoped to:
  - `ZohoCommerce.items.READ`
  - `ZohoCommerce.salesorders.READ`

### Installation

1. Install dependencies using `npm`:

```sh
npm install
```

2. Create your local environment file from the example template:

```sh
cp .env.example .env.local
```

3. Populate the required values in `.env.local` (see [Environment Variables](#environment-variables)).

4. Start the development server:

```sh
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) and verify configuration health at [http://localhost:3000/api/health](http://localhost:3000/api/health).

---

## Environment Variables

Configure the following variables in `.env.local` (see [`.env.example`](.env.example)):

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `ZOHO_ORG_ID` | Yes | — | Zoho Commerce organization ID. |
| `ZOHO_STORE_ID` | Recommended | — | Zoho Commerce store ID. |
| `ZOHO_STORE_DOMAIN` | Yes | — | Published Zoho Commerce storefront domain (e.g. `yourstore.zohostore.in`, without protocol). |
| `ZOHO_CURRENCY` | No | `INR` | Store currency code normalized to uppercase. |
| `ZOHO_ACCOUNTS_BASE_URL` | No | `https://accounts.zoho.in` | Zoho OAuth server base URL (India DC). |
| `ZOHO_COMMERCE_BASE_URL` | No | `https://commerce.zoho.in` | Zoho Commerce API base URL (India DC). |
| `ZOHO_REFRESH_TOKEN` | Yes | — | Server-side Zoho OAuth 2.0 refresh token with `ZohoCommerce.items.READ,ZohoCommerce.salesorders.READ`. |
| `ZOHO_FEATURED_COLLECTION_IDS` | No | `""` | Comma-separated Zoho Commerce collection IDs rendered on `/` and `/collections`. |
| `SESSION_SECRET` | Yes | — | Strong random secret (16+ characters minimum, 32+ recommended) used to encrypt the `zc_store_session` cookie. |
| `NEXT_PUBLIC_SITE_URL` | No | `Your-site-URL` | Public app origin used for checkout return/cancel URLs. Contains no secrets. |

---

## Local Development & Scripts

All scripts are defined in [`package.json`](package.json):

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Next.js development server. |
| `npm run build` | Builds the production application (requires network access for `next/font/google`). |
| `npm start` | Starts the compiled production server after `npm run build`. |
| `npm run lint` | Runs ESLint (`eslint-config-next/core-web-vitals`). |

---

## Key Features

### Storefront & Catalog
- **Home (`/`)**: Dynamic hero populated from Zoho store metadata, featured products grid, category cards, and curated featured collections.
- **Catalog Browsing (`/products`, `/categories/[id]`)**: Filter by category, in-stock status, min/max INR price range, and deterministic sorting (`featured`, `newest`, `price_asc`, `price_desc`, `name_asc`) with page-based pagination.
- **Collections (`/collections`, `/collections/[id]`)**: Displays configured featured collections alongside all synced store categories.
- **Product Search (`/search`)**: Header search dialog and dedicated `/search` route backed by Zoho Commerce search with catalog fallback.
- **Product Detail (`/products/[id]`)**: Interactive multi-image gallery, variant option groups (`ToggleGroup`) with color swatches and stock states, quantity controls bounded by `stockAvailable`, store policy accordion, and category-based related products.

### Shopping Bag & Cart Synchronization
- **Cart Provider (`src/components/providers/cart-provider.jsx`)**: Serializes cart updates through a promise queue to prevent race conditions on the encrypted `zc_store_session` cookie.
- **Slide-Over Bag Drawer & Full Cart Page (`/cart`)**: Live add, quantity update, and item removal with stock/maximum-order-quantity guards and automatic recovery if a stale cart session is encountered.

### Checkout & Payments
- **Multi-Step Checkout (`/checkout`)**:
  1. Contact & shipping address capture with country/state hydration from Zoho Commerce.
  2. Delivery method selection, auto-selecting the first shipping option when available.
  3. Coupon code application, payment method selection, online redirect to Zoho SecurePay, or offline/COD order completion.
- **Checkout Return Pages (`/checkout/success`, `/checkout/cancel`)**: Server-side order verification and automatic cart/checkout session cleanup after completed orders.

### Customer Account & Portal
- **Account & Order History (`/account`, `/account/login`, `/account/signup`, `/account/orders/[id]`)**: Integrates with Zoho Storefront Portal via embedded portal frames and direct portal links, displaying authenticated customer profile and order details.

---

## Architecture & Application Workflow

### Directory Structure

```text
src/
├── app/
│   ├── account/              # Customer portal account, login, signup, order detail pages
│   ├── api/                  # Next.js Route Handlers (health, catalog, cart, checkout, account)
│   ├── cart/                 # Full shopping bag page
│   ├── categories/[id]/      # Category listing page
│   ├── checkout/             # Checkout flow + success & cancel return pages
│   ├── collections/          # Collections index & collection detail pages
│   ├── products/             # All products & product detail pages
│   ├── search/               # Catalog search page
│   ├── globals.css           # Tailwind CSS v4 + storefront OKLCH design tokens
│   ├── layout.js             # Root layout with store metadata, header, footer, CartProvider
│   └── page.js               # Storefront homepage
├── components/
│   ├── cart/                 # Slide-over CartDrawer
│   ├── catalog/              # ProductCard, ProductGallery, ProductDetailClient, ProductFilters, CollectionCard
│   ├── checkout/             # ClearCartOnSuccess handler
│   ├── layout/               # Header (with search dialog & mobile drawer) and Footer
│   ├── providers/            # Serialized CartProvider context
│   ├── shared/               # PriceDisplay, StockBadge, StorefrontError, EmptyState, ProductGridSkeleton
│   └── ui/                   # Base UI + shadcn/ui primitives
└── lib/
    ├── zoho/                 # Server-only Zoho OAuth, Admin/Storefront/Portal clients, normalizers
    ├── api-response.js       # Standardized JSON error responses
    ├── env.js                # Server env reader & config status validation
    ├── format.js             # INR currency formatting, HTML stripping, discount calculation
    ├── session.js            # AES-256-GCM httpOnly cookie encryption/decryption
    └── utils.js              # Classname helper re-export (`cn`)
```

### Data & Session Flow

1. **OAuth & Catalog Enrichment (`src/lib/zoho/oauth.js`, `src/lib/zoho/catalog.js`)**: Server modules cache and refresh Zoho OAuth access tokens, merge product data with live variant stock, and resolve Zoho CDN/domain image URLs.
2. **Encrypted Storefront Session (`src/lib/session.js`)**: Cart IDs, checkout IDs, Zoho storefront cookies, CSRF tokens, and portal cookies are encrypted with AES-256-GCM using `SESSION_SECRET` and stored in the `httpOnly` cookie `zc_store_session`.
3. **Serialized Cart & Checkout Updates**: Client mutations run through Next.js Route Handlers (`src/app/api/`), which keep Zoho tokens and storefront cookies strictly on the server and rotate the updated encrypted session cookie onto the response.

---

## Configuration Notes & Optional Features

- **Featured Collections (`ZOHO_FEATURED_COLLECTION_IDS`)**: Zoho Commerce does not expose a list-all collections endpoint. Configure comma-separated collection IDs in `ZOHO_FEATURED_COLLECTION_IDS` to display curated collections on `/` and `/collections`. Any collection remains accessible directly at `/collections/[id]`.
- **Image Remote Patterns (`next.config.mjs`)**: Preconfigured for `*.zohoecommerce.in`, `*.zohoecommerce.com`, `*.zohostore.com`, `*.zohostore.in`, `*.zohostatic.com`, `*.zohostatic.in`, `commerce.zoho.in`, and `commerce.zoho.com`, with `unoptimized` enabled on storefront product images for custom Zoho store domains.
- **Deployment Target**: Designed as a full-stack Next.js server application (SSR + API routes + `node:crypto` session encryption). If deploying to **Zoho Catalyst Slate**, ensure runtime environment variables from [`.env.example`](.env.example) are configured in the Catalyst console before building and deploying.

---

## Troubleshooting

- **`Zoho Commerce Configuration Required` or `ZOHO_CONFIG_MISSING` (`503`)**:
  Open `/api/health` in your browser to see which variables are missing in `missingAdmin`, `missingStorefront`, or `missingSession`. Ensure `ZOHO_ORG_ID`, `ZOHO_STORE_DOMAIN`, `ZOHO_REFRESH_TOKEN`, and a 16+ character `SESSION_SECRET` are set in `.env.local`, then restart `npm run dev`.
- **`ZOHO_OAUTH_REFRESH_FAILED` (`401` / `502`)**:
  Verify that your Zoho OAuth refresh token was generated on the **India data center (`accounts.zoho.in`)** with scopes `ZohoCommerce.items.READ,ZohoCommerce.salesorders.READ`.
- **Session not persisting across requests**:
  Confirm `SESSION_SECRET` is at least 16 characters long (32+ recommended) and unchanged between server restarts. In production (`NODE_ENV=production`), `zc_store_session` sets `secure: true`, requiring HTTPS.
- **`npm run build` fails to download Google Fonts**:
  `src/app/layout.js` loads `Geist` and `Geist_Mono` via `next/font/google`. Ensure outbound HTTPS access to `fonts.googleapis.com` is available in your build environment.
- **Empty Featured Collections section**:
  Set `ZOHO_FEATURED_COLLECTION_IDS` in `.env.local` to one or more valid Zoho Commerce collection IDs.

---

## License

This repository is marked `"private": true` in [`package.json`](package.json) and does not currently include a separate `LICENSE` file.
