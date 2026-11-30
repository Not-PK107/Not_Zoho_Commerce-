import { Suspense } from "react";
import Link from "next/link";
import { Package, Search } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { ProductCard } from "@/components/catalog/product-card";
import { ProductFilters } from "@/components/catalog/product-filters";
import {
  ProductGridSkeleton,
  StorefrontError,
} from "@/components/shared/state-views";
import { listCatalogProducts, listCategories } from "@/lib/zoho/catalog";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "All Products",
  description: "Browse every published product with live pricing and stock.",
};

export default async function ProductsPage({ searchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page || 1));
  const categoryId = params?.categoryId || "";
  const sort = params?.sort || "featured";
  const inStockOnly = params?.inStockOnly === "true";
  const minPrice = params?.minPrice || null;
  const maxPrice = params?.maxPrice || null;

  let categories = [];
  let catalogResult = null;
  let loadError = null;

  try {
    const [cats, prodRes] = await Promise.all([
      listCategories().catch(() => []),
      listCatalogProducts({
        categoryId,
        sort,
        inStockOnly,
        minPrice,
        maxPrice,
        page,
        perPage: 24,
      }),
    ]);
    categories = cats;
    catalogResult = prodRes;
  } catch (err) {
    loadError = err;
  }

  const products = catalogResult?.products || [];
  const pagination = catalogResult?.pagination;

  const buildPageHref = (targetPage) => {
    const q = new URLSearchParams();
    if (categoryId) q.set("categoryId", categoryId);
    if (sort !== "featured") q.set("sort", sort);
    if (inStockOnly) q.set("inStockOnly", "true");
    if (minPrice) q.set("minPrice", minPrice);
    if (maxPrice) q.set("maxPrice", maxPrice);
    if (targetPage > 1) q.set("page", String(targetPage));
    const str = q.toString();
    return str ? `/products?${str}` : "/products";
  };

  return (
    <div className="storefront-container storefront-section">
      <div className="mb-8 flex flex-col gap-6 border-b border-border pb-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <h1 className="storefront-heading text-3xl font-semibold sm:text-4xl">
              All Products
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
              Browse the full catalogue with live Zoho Commerce pricing and
              real-time variant stock.
            </p>
          </div>

          <form
            action="/search"
            method="GET"
            className="flex w-full max-w-sm items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                name="q"
                placeholder="Search products..."
                className="pl-9"
              />
            </div>
            <Button type="submit" variant="secondary">
              Search
            </Button>
          </form>
        </div>

        <Suspense fallback={<ProductGridSkeleton count={4} />}>
          <ProductFilters categories={categories} basePath="/products" />
        </Suspense>
      </div>

      {loadError ? (
        <StorefrontError
          message={loadError.message}
          isConfigError={Boolean(loadError.isConfigError)}
        />
      ) : products.length === 0 ? (
        <Empty className="border py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Package />
            </EmptyMedia>
            <EmptyTitle>No products match your filters</EmptyTitle>
            <EmptyDescription>
              Try clearing your price, category, or stock filters to see more
              products.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link
              href="/products"
              className={buttonVariants({ variant: "outline" })}
            >
              Reset Filters
            </Link>
          </EmptyContent>
        </Empty>
      ) : (
        <>
          <div className="mb-6 flex items-center justify-between">
            <p className="text-sm text-muted-foreground tabular-nums">
              Showing {products.length} of{" "}
              {pagination?.total ?? products.length}{" "}
              {(pagination?.total ?? products.length) === 1
                ? "product"
                : "products"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.productId} product={product} />
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <Pagination className="mt-12 border-t pt-6">
              <PaginationContent className="w-full justify-between">
                <PaginationItem>
                  {pagination.page > 1 ? (
                    <PaginationPrevious
                      href={buildPageHref(pagination.page - 1)}
                      text="Previous Page"
                      className="border border-border"
                    />
                  ) : (
                    <span />
                  )}
                </PaginationItem>
                <PaginationItem>
                  <span className="text-sm text-muted-foreground tabular-nums">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                </PaginationItem>
                <PaginationItem>
                  {pagination.page < pagination.totalPages ? (
                    <PaginationNext
                      href={buildPageHref(pagination.page + 1)}
                      text="Next Page"
                      className="border border-border"
                    />
                  ) : (
                    <span />
                  )}
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </>
      )}
    </div>
  );
}
