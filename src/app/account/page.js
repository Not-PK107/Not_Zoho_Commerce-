import Link from "next/link";
import { ExternalLink, LogIn, Package, UserCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { getStoreSession } from "@/lib/session";
import {
  getCurrentPortalUser,
  getPortalOrders,
  getPortalUrls,
} from "@/lib/zoho/portal";
import { formatCurrency } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Account & Orders",
  description: "Manage your Zoho Commerce customer account and order history.",
};

export default async function AccountPage() {
  const session = await getStoreSession();
  const portalUrls = await getPortalUrls("/account").catch(() => null);
  const current = await getCurrentPortalUser(session);

  let orders = [];
  if (current.authenticated) {
    orders = await getPortalOrders(session).catch(() => []);
  }

  return (
    <div className="storefront-container storefront-section max-w-5xl space-y-8">
      <Breadcrumb>
        <BreadcrumbList className="text-xs sm:text-sm">
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/" />}>Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="font-medium">Account</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-8">
        <div className="space-y-2">
          <h1 className="storefront-heading text-3xl font-semibold sm:text-4xl">
            Customer Account
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Managed through Zoho Commerce Storefront Portal.
          </p>
        </div>

        {!current.authenticated && (
          <div className="flex gap-2">
            <Link
              href="/account/login"
              className={buttonVariants({
                variant: "outline",
                className: "gap-2",
              })}
            >
              <LogIn className="size-4" />
              Sign In
            </Link>
            <Link href="/account/signup" className={buttonVariants()}>
              Create Account
            </Link>
          </div>
        )}
      </div>

      {!current.authenticated ? (
        <Alert>
          <UserCheck className="size-4" />
          <AlertTitle>Zoho Storefront Portal Authentication</AlertTitle>
          <AlertDescription className="mt-1 space-y-4">
            <p className="text-sm leading-relaxed">
              Customer login and signup in Zoho Commerce are handled by the Zoho
              Storefront Portal (<code>/signin</code> and <code>/signup</code>),
              which issues Zoho portal session cookies.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/account/login"
                className={buttonVariants({ size: "sm" })}
              >
                Open Sign In Page
              </Link>
              <Link
                href="/account/signup"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Open Sign Up Page
              </Link>
              {portalUrls?.signinUrl && (
                <a
                  href={portalUrls.signinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({
                    variant: "secondary",
                    size: "sm",
                    className: "gap-1.5",
                  })}
                >
                  Open Zoho Portal Directly
                  <ExternalLink className="size-3.5" />
                </a>
              )}
            </div>
          </AlertDescription>
        </Alert>
      ) : (
        <div className="space-y-6">
          <Card className="shadow-(--storefront-shadow-card)">
            <CardHeader>
              <CardTitle>Profile</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-semibold">
                  {current.user?.user || "Portal Customer"}
                </p>
                <p className="text-xs text-muted-foreground">
                  Authenticated via Zoho Storefront Portal
                </p>
              </div>
              {portalUrls?.logoutUrl && (
                <a
                  href={portalUrls.logoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "gap-1.5",
                  })}
                >
                  Sign Out on Zoho Portal
                  <ExternalLink className="size-3.5" />
                </a>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-(--storefront-shadow-card)">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="size-4" />
                Order History
              </CardTitle>
            </CardHeader>
            <CardContent>
              {orders.length === 0 ? (
                <Empty className="border py-12">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <Package />
                    </EmptyMedia>
                    <EmptyTitle className="text-base">No orders yet</EmptyTitle>
                    <EmptyDescription>
                      No orders found for this customer account yet.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              ) : (
                <div className="divide-y divide-border">
                  {orders.map((order) => {
                    const id = String(
                      order.salesorder_id || order.order_id || order.id
                    );
                    return (
                      <div
                        key={id}
                        className="flex flex-wrap items-center justify-between gap-4 py-4 text-sm first:pt-0 last:pb-0"
                      >
                        <div>
                          <p className="font-semibold tabular-nums">
                            {order.salesorder_number || id}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {order.date || order.created_time || ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          {order.status && (
                            <Badge variant="outline">{order.status}</Badge>
                          )}
                          {order.total !== undefined && (
                            <span className="font-semibold tabular-nums">
                              {formatCurrency(
                                order.total,
                                order.currency_code || "INR"
                              )}
                            </span>
                          )}
                          <Link
                            href={`/account/orders/${id}`}
                            className={buttonVariants({
                              size: "sm",
                              variant: "outline",
                            })}
                          >
                            View
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
