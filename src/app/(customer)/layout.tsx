import { CustomerFooter } from "@/components/customer/CustomerFooter";
import { CustomerHeader } from "@/components/customer/CustomerHeader";
import { StorefrontProviders } from "@/components/customer/StorefrontProviders";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationJsonLd, webSiteJsonLd } from "@/lib/seo/json-ld";

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <StorefrontProviders>
    <JsonLd data={[organizationJsonLd(), webSiteJsonLd()]} />
    <div className="flex min-h-full flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand-card focus:px-3 focus:py-2 focus:shadow-brand-soft"
      >
        Skip to main content
      </a>
      <CustomerHeader />
      {children}
      <CustomerFooter />
    </div>
    </StorefrontProviders>
  );
}
