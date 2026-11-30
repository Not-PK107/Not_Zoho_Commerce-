import Link from "next/link";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { getPortalUrls } from "@/lib/zoho/portal";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Customer Sign In",
};

export default async function LoginPage() {
  const portalUrls = await getPortalUrls("/account").catch(() => null);

  return (
    <div className="storefront-container storefront-section max-w-3xl space-y-6">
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
            <BreadcrumbPage className="font-medium">Sign In</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="space-y-2 border-b border-border pb-6">
        <h1 className="storefront-heading text-3xl font-semibold sm:text-4xl">
          Customer Sign In
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          Authenticate directly with your Zoho Commerce Storefront Portal
          account.
        </p>
      </div>

      {!portalUrls ? (
        <Alert>
          <ShieldCheck className="size-4" />
          <AlertTitle>Store Domain Required</AlertTitle>
          <AlertDescription className="mt-1 space-y-2">
            <p className="text-sm">
              Set <code>ZOHO_STORE_DOMAIN</code> in <code>.env.local</code> so
              the storefront can connect to your Zoho Storefront Portal{" "}
              <code>/signin</code> endpoint.
            </p>
          </AlertDescription>
        </Alert>
      ) : (
        <Card className="shadow-(--storefront-shadow-card)">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <CardTitle className="text-lg">Zoho Storefront Portal</CardTitle>
            <a
              href={portalUrls.signinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({
                size: "sm",
                variant: "outline",
                className: "gap-1.5",
              })}
            >
              Open in New Tab
              <ExternalLink className="size-3.5" />
            </a>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-border bg-background">
              <iframe
                src={portalUrls.signinUrl}
                title="Zoho Commerce Customer Sign In"
                className="h-[520px] w-full border-0"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                Need an account?{" "}
                <Link
                  href="/account/signup"
                  className="text-foreground underline underline-offset-4"
                >
                  Create one here
                </Link>
              </span>
              <a
                href={portalUrls.forgotPasswordUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline underline-offset-4"
              >
                Forgot password?
              </a>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
