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
  title: "Create Account",
};

export default async function SignupPage() {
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
            <BreadcrumbPage className="font-medium">
              Create Account
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="space-y-2 border-b border-border pb-6">
        <h1 className="storefront-heading text-3xl font-semibold sm:text-4xl">
          Create Account
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          Register directly with Zoho Commerce Storefront Portal.
        </p>
      </div>

      {!portalUrls ? (
        <Alert>
          <ShieldCheck className="size-4" />
          <AlertTitle>Store Domain Required</AlertTitle>
          <AlertDescription className="mt-1">
            Set <code>ZOHO_STORE_DOMAIN</code> in <code>.env.local</code> to load
            the Zoho Storefront Portal registration page.
          </AlertDescription>
        </Alert>
      ) : (
        <Card className="shadow-(--storefront-shadow-card)">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <CardTitle className="text-lg">
              Zoho Storefront Registration
            </CardTitle>
            <a
              href={portalUrls.signupUrl}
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
                src={portalUrls.signupUrl}
                title="Zoho Commerce Customer Sign Up"
                className="h-[560px] w-full border-0"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/account/login"
                className="text-foreground underline underline-offset-4"
              >
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
