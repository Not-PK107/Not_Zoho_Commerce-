import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/providers/cart-provider";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { getStoreMeta, listCategories } from "@/lib/zoho/catalog";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  try {
    const metaRes = await getStoreMeta().catch(() => null);
    const storeName = metaRes?.meta?.general?.storeName || "Zoho Commerce Store";
    const description =
      metaRes?.meta?.general?.description ||
      "Headless Next.js e-commerce storefront powered by Zoho Commerce India.";

    return {
      title: {
        default: storeName,
        template: `%s | ${storeName}`,
      },
      description,
    };
  } catch {
    return {
      title: "Zoho Commerce Store",
      description:
        "Headless Next.js e-commerce storefront powered by Zoho Commerce India.",
    };
  }
}

export default async function RootLayout({ children }) {
  let categories = [];
  let storeTitle = "Zoho Commerce Store";
  let storeDescription = "";

  try {
    const [cats, metaRes] = await Promise.all([
      listCategories().catch(() => []),
      getStoreMeta().catch(() => null),
    ]);
    categories = cats;
    if (metaRes?.meta?.general?.storeName) {
      storeTitle = metaRes.meta.general.storeName;
    }
    if (metaRes?.meta?.general?.description) {
      storeDescription = metaRes.meta.general.description;
    }
  } catch {
    // Graceful fallback before Zoho credentials are populated in .env.local
  }

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="storefront-canvas flex min-h-full flex-col">
        <CartProvider>
          <Header storeTitle={storeTitle} categories={categories} />
          <main className="flex-1">{children}</main>
          <Footer
            storeTitle={storeTitle}
            storeDescription={storeDescription}
            categories={categories}
          />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
