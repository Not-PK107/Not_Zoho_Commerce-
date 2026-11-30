import { Layers } from "lucide-react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { CollectionCard } from "@/components/catalog/collection-card";
import { StorefrontError } from "@/components/shared/state-views";
import { listCategories, listFeaturedCollections } from "@/lib/zoho/catalog";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Collections & Categories",
  description: "Explore curated collections and catalog categories.",
};

export default async function CollectionsIndexPage() {
  let collections = [];
  let categories = [];
  let loadError = null;

  try {
    const [cols, cats] = await Promise.all([
      listFeaturedCollections().catch(() => []),
      listCategories(),
    ]);
    collections = cols;
    categories = cats;
  } catch (err) {
    loadError = err;
  }

  return (
    <div className="storefront-container storefront-section space-y-12">
      <div className="space-y-2 border-b border-border pb-8">
        <h1 className="storefront-heading text-3xl font-semibold sm:text-4xl">
          Collections &amp; Categories
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          Explore curated collections and catalog categories synced directly
          from Zoho Commerce.
        </p>
      </div>

      {loadError ? (
        <StorefrontError
          message={loadError.message}
          isConfigError={Boolean(loadError.isConfigError)}
        />
      ) : (
        <>
          <section className="space-y-6">
            <div className="space-y-1">
              <p className="storefront-kicker">Curated</p>
              <h2 className="storefront-heading text-2xl font-semibold">
                Featured Collections
              </h2>
            </div>

            {collections.length === 0 ? (
              <Empty className="border py-12">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Layers />
                  </EmptyMedia>
                  <EmptyTitle>No featured collections configured</EmptyTitle>
                  <EmptyDescription>
                    Add comma-separated collection IDs to{" "}
                    <code>ZOHO_FEATURED_COLLECTION_IDS</code> in{" "}
                    <code>.env.local</code>, or visit{" "}
                    <code>/collections/[collectionId]</code> directly.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {collections.map(({ collection, products }) => (
                  <CollectionCard
                    key={collection.id}
                    href={`/collections/${collection.id}`}
                    title={collection.name}
                    description={collection.description}
                    imageUrl={products?.[0]?.primaryImage || null}
                    itemCount={products.length}
                    kicker="Collection"
                  />
                ))}
              </div>
            )}
          </section>

          <section className="space-y-6 border-t border-border pt-12">
            <div className="space-y-1">
              <p className="storefront-kicker">Catalogue</p>
              <h2 className="storefront-heading text-2xl font-semibold">
                All Store Categories
              </h2>
            </div>

            {categories.length === 0 ? (
              <Empty className="border py-16">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Layers />
                  </EmptyMedia>
                  <EmptyTitle>No categories available</EmptyTitle>
                  <EmptyDescription>
                    Categories from Zoho Commerce will appear here once
                    configured.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {categories.map((cat) => (
                  <CollectionCard
                    key={cat.categoryId}
                    href={`/categories/${cat.categoryId}`}
                    title={cat.name}
                    description={cat.description}
                    itemCount={
                      typeof cat.productCount === "number"
                        ? cat.productCount
                        : null
                    }
                    kicker="Category"
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
