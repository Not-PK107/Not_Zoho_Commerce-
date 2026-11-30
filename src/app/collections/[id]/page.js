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
import { StorefrontError } from "@/components/shared/state-views";
import { getCollectionById } from "@/lib/zoho/catalog";

export const dynamic = "force-dynamic";

export default async function CollectionDetailPage({ params }) {
  const { id } = await params;

  let collectionData = null;
  let loadError = null;

  try {
    collectionData = await getCollectionById(id);
  } catch (err) {
    loadError = err;
  }

  const collection = collectionData?.collection;
  const products = collectionData?.products || [];

  return (
    <div className="storefront-container py-8 lg:py-12">
      <Breadcrumb className="mb-6">
        <BreadcrumbList className="text-xs sm:text-sm">
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/" />}>Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/collections" />}>
              Collections
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="truncate font-medium">
              {collection?.name || id}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {loadError ? (
        <StorefrontError
          message={loadError.message}
          isConfigError={Boolean(loadError.isConfigError)}
        />
      ) : (
        <>
          <Card className="storefront-surface-hero mb-10 gap-0 py-0 shadow-(--storefront-shadow-card)">
            <div className="space-y-3 p-6 sm:p-8 lg:p-10">
              <p className="storefront-kicker">Collection</p>
              <h1 className="storefront-heading text-3xl font-semibold sm:text-4xl">
                {collection?.name || "Collection"}
              </h1>
              {collection?.description && (
                <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {collection.description}
                </p>
              )}
            </div>
          </Card>

          <div className="mb-6 flex items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground tabular-nums">
              Showing {products.length}{" "}
              {products.length === 1 ? "product" : "products"}
            </p>
          </div>

          {products.length === 0 ? (
            <Empty className="border py-16">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Package />
                </EmptyMedia>
                <EmptyTitle>No products in this collection</EmptyTitle>
                <EmptyDescription>
                  This Zoho Commerce collection does not currently contain
                  published items.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Link
                  href="/collections"
                  className={buttonVariants({ variant: "outline" })}
                >
                  Back to Collections
                </Link>
              </EmptyContent>
            </Empty>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.productId} product={product} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
