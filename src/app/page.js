import Link from "next/link";
import { ArrowRight, ArrowUpRight, Layers, Package } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { ProductCard } from "@/components/catalog/product-card";
import { CollectionCard } from "@/components/catalog/collection-card";
import { StorefrontError } from "@/components/shared/state-views";
import {
  getStoreMeta,
  listCatalogProducts,
  listCategories,
  listFeaturedCollections,
} from "@/lib/zoho/catalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let products = [];
  let categories = [];
  let collections = [];
  let storeName = "Zoho Commerce Store";
  let storeDescription = "";
  let loadError = null;

  try {
    const [productsRes, categoriesRes, collectionsRes, metaRes] =
      await Promise.all([
        listCatalogProducts({ perPage: 8, sort: "featured" }),
        listCategories().catch(() => []),
        listFeaturedCollections().catch(() => []),
        getStoreMeta().catch(() => null),
      ]);
    products = productsRes.products || [];
    categories = categoriesRes || [];
    collections = collectionsRes || [];
    if (metaRes?.meta?.general?.storeName) {
      storeName = metaRes.meta.general.storeName;
    }
    if (metaRes?.meta?.general?.description) {
      storeDescription = metaRes.meta.general.description;
    }
  } catch (err) {
    loadError = err;
  }

  return (
    <div className="flex flex-col">
      {/* Store Hero */}
      <section className="storefront-surface-hero storefront-section border-b border-border">
        <div className="storefront-container">
          <div className="max-w-3xl space-y-5">
            <p className="storefront-kicker">
              Live Storefront &bull; INR (₹)
            </p>
            <h1 className="storefront-heading text-4xl font-semibold sm:text-5xl">
              {storeName}
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {storeDescription ||
                `Browse products published directly from ${storeName} with live Zoho Commerce availability, pricing, and checkout.`}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/products"
                className={buttonVariants({
                  size: "lg",
                  className: "gap-2 px-6",
                })}
              >
                Browse All Products
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/collections"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "px-6",
                })}
              >
                Explore Collections
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured / Latest Store Products */}
      <section className="storefront-container storefront-section">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <h2 className="storefront-heading text-2xl font-semibold sm:text-3xl">
              Featured Products
            </h2>
            <p className="text-sm text-muted-foreground">
              Showing published products from {storeName} with real-time stock.
            </p>
          </div>
          <Link
            href="/products"
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "gap-1.5 self-start sm:self-auto",
            })}
          >
            All Products
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {loadError ? (
          <StorefrontError
            message={loadError.message}
            isConfigError={Boolean(loadError.isConfigError)}
          />
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.productId} product={product} />
            ))}
          </div>
        ) : (
          <Empty className="border py-16">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Package />
              </EmptyMedia>
              <EmptyTitle>No published products yet</EmptyTitle>
              <EmptyDescription>
                No active storefront products were returned from Zoho Commerce
                yet.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </section>

      {/* Shop by Category */}
      {categories.length > 0 && (
        <section className="storefront-surface-subtle storefront-section border-t border-border">
          <div className="storefront-container">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="space-y-1">
                <p className="storefront-kicker">Categories</p>
                <h2 className="storefront-heading text-2xl font-semibold sm:text-3xl">
                  Shop by Category
                </h2>
              </div>
              <Link
                href="/collections"
                className={buttonVariants({
                  variant: "outline",
                  size: "sm",
                  className: "gap-1.5 self-start sm:self-auto",
                })}
              >
                View All Categories
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {categories.slice(0, 8).map((cat) => (
                <Link
                  key={cat.categoryId}
                  href={`/categories/${cat.categoryId}`}
                  className="group block h-full"
                >
                  <Card className="h-full gap-0 py-0 shadow-(--storefront-shadow-card) transition-all duration-200 hover:ring-ring/60 hover:shadow-(--storefront-shadow-card-hover)">
                    <CardContent className="flex items-start justify-between gap-3 px-(--card-spacing) py-(--card-spacing)">
                      <div className="space-y-1.5">
                        <Layers className="size-4 text-muted-foreground transition-colors group-hover:text-primary" />
                        <CardTitle className="line-clamp-1 text-sm tracking-tight transition-colors group-hover:text-primary group-hover:underline group-hover:underline-offset-4">
                          {cat.name}
                        </CardTitle>
                        {typeof cat.productCount === "number" && (
                          <p className="text-xs text-muted-foreground tabular-nums">
                            {cat.productCount}{" "}
                            {cat.productCount === 1 ? "item" : "items"}
                          </p>
                        )}
                      </div>
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-(--storefront-radius-control) border border-border bg-secondary text-secondary-foreground transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                        <ArrowUpRight className="size-3.5" />
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Curated Collections */}
      {collections.length > 0 && (
        <section className="storefront-container storefront-section border-t border-border">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-1">
              <p className="storefront-kicker">Featured</p>
              <h2 className="storefront-heading text-2xl font-semibold sm:text-3xl">
                Curated Collections
              </h2>
            </div>
            <Link
              href="/collections"
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "gap-1.5 self-start sm:self-auto",
              })}
            >
              All Collections
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {collections.map(({ collection, products: colProducts }) => (
              <CollectionCard
                key={collection.id}
                href={`/collections/${collection.id}`}
                title={collection.name}
                description={collection.description}
                imageUrl={colProducts?.[0]?.primaryImage || null}
                itemCount={colProducts.length}
                kicker="Collection"
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
