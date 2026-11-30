import { Suspense } from "react";
import Link from "next/link";
import { Package } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { ProductCard } from "@/components/catalog/product-card";
import { ProductFilters } from "@/components/catalog/product-filters";
import {
  ProductGridSkeleton,
  StorefrontError,
} from "@/components/shared/state-views";
import {
  getStorefrontCategory,
  listCatalogProducts,
  listCategories,
} from "@/lib/zoho/catalog";

export const dynamic = "force-dynamic";

export default async function CategoryDetailPage({ params, searchParams }) {
  const { id } = await params;
  const query = await searchParams;
  const sort = query?.sort || "featured";
  const inStockOnly = query?.inStockOnly === "true";
  const minPrice = query?.minPrice || null;
  const maxPrice = query?.maxPrice || null;

  let category = null;
  let products = [];
  let loadError = null;

  try {
    const [catList, storefrontCatRes, catalogRes] = await Promise.all([
      listCategories().catch(() => []),
      getStorefrontCategory(id).catch(() => null),
      listCatalogProducts({
        categoryId: id,
        sort,
        inStockOnly,
        minPrice,
        maxPrice,
        perPage: 48,
      }).catch(() => null),
    ]);

    const matchedMeta = catList.find(
      (c) => String(c.categoryId) === String(id)
    );
    category = storefrontCatRes?.category ||
      matchedMeta || {
        categoryId: id,
        name: "Category",
        description: "",
      };

    products = catalogRes?.products || storefrontCatRes?.products || [];
    if (!catalogRes && storefrontCatRes?.products) {
      if (inStockOnly) products = products.filter((p) => !p.isOutOfStock);
      if (minPrice)
        products = products.filter((p) => p.sellingPrice >= Number(minPrice));
      if (maxPrice)
        products = products.filter((p) => p.sellingPrice <= Number(maxPrice));
      if (sort === "price_asc")
        products.sort((a, b) => a.sellingPrice - b.sellingPrice);
      if (sort === "price_desc")
        products.sort((a, b) => b.sellingPrice - a.sellingPrice);
      if (sort === "name_asc")
        products.sort((a, b) => a.name.localeCompare(b.name));
    }
  } catch (err) {
    loadError = err;
  }

  return (
    <div className="storefront-container py-8 lg:py-12">
      <Breadcrumb className="mb-6">
        <BreadcrumbList className="text-xs sm:text-sm">
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/" />}>Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/products" />}>
              All Products
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="truncate font-medium">
              {category?.name || "Category"}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <Card className="storefront-surface-hero mb-8 gap-0 py-0 shadow-(--storefront-shadow-card)">
        <div className="space-y-3 p-6 sm:p-8 lg:p-10">
          <p className="storefront-kicker">Category</p>
          <h1 className="storefront-heading text-3xl font-semibold sm:text-4xl">
            {category?.name || "Category"}
          </h1>
          {category?.description && (
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {category.description}
            </p>
          )}
        </div>
      </Card>

      <div className="mb-8 space-y-4">
        <Suspense fallback={<ProductGridSkeleton count={4} />}>
          <ProductFilters
            basePath={`/categories/${id}`}
            hideCategorySelect={true}
          />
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
            <EmptyTitle>No products in this category</EmptyTitle>
            <EmptyDescription>
              No matching items were found in this Zoho Commerce category.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link
              href="/products"
              className={buttonVariants({ variant: "outline" })}
            >
              Browse All Products
            </Link>
          </EmptyContent>
        </Empty>
      ) : (
        <>
          <p className="mb-6 text-sm text-muted-foreground tabular-nums">
            Showing {products.length}{" "}
            {products.length === 1 ? "product" : "products"}
          </p>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.productId} product={product} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
