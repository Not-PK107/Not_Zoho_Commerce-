import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { StorefrontError } from "@/components/shared/state-views";
import { getStoreSession } from "@/lib/session";
import { getPortalOrderDetail } from "@/lib/zoho/portal";
import { formatCurrency } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({ params }) {
  const { id } = await params;
  const session = await getStoreSession();

  let order = null;
  let loadError = null;

  try {
    order = await getPortalOrderDetail(session, id);
  } catch (err) {
    loadError = err;
  }

  return (
    <div className="storefront-container storefront-section max-w-4xl space-y-6">
      <Breadcrumb>
        <BreadcrumbList className="text-xs sm:text-sm">
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/" />}>Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/account" />}>
              Account
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="font-medium">Order {id}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {loadError || !order ? (
        <StorefrontError
          title="Order Details Unavailable"
          message={
            loadError?.message ||
            "Sign in via Zoho Storefront Portal to inspect your order."
          }
          actionHref="/account/login"
          actionLabel="Sign In"
        />
      ) : (
        <Card className="shadow-(--storefront-shadow-card)">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="storefront-heading text-xl font-semibold tabular-nums">
              Order #{order.salesorder_number || order.salesorder_id || id}
            </CardTitle>
            {order.status && <Badge variant="outline">{order.status}</Badge>}
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="divide-y divide-border">
              {(order.line_items || []).map((item, idx) => (
                <div
                  key={item.line_item_id || idx}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      Qty: {item.quantity}
                    </p>
                  </div>
                  <span className="font-medium tabular-nums">
                    {formatCurrency(
                      item.item_total ?? item.rate ?? 0,
                      order.currency_code || "INR"
                    )}
                  </span>
                </div>
              ))}
            </div>
            {order.total !== undefined && (
              <div className="flex justify-between border-t border-border pt-4 text-base font-semibold">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatCurrency(order.total, order.currency_code || "INR")}
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
