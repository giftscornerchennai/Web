import { Container } from "@/components/ui/Container";
import { FooterEventCta } from "@/components/customer/footer/FooterEventCta";
import { FooterBrandColumn } from "@/components/customer/footer/FooterBrandColumn";
import {
  FooterCategoriesColumn,
  FooterCompanyColumn,
  FooterOccasionColumn,
} from "@/components/customer/footer/FooterLinkColumns";
import { FooterMobileSections } from "@/components/customer/footer/FooterMobileSections";
import { FooterBottomBar } from "@/components/customer/footer/FooterBottomBar";
import { footerLocationChip } from "@/config/footer";
import { getStorefrontCategoriesSafe } from "@/services/storefront.service";

export async function CustomerFooter() {
  const categories = await getStorefrontCategoriesSafe();

  return (
    <footer className="mt-auto border-t border-brand-border bg-brand-card">
      <FooterEventCta />

      <Container className="py-10 sm:py-12">
        <div className="hidden gap-10 lg:grid lg:grid-cols-4">
          <FooterBrandColumn />
          <FooterOccasionColumn />
          <FooterCategoriesColumn categories={categories} />
          <FooterCompanyColumn />
        </div>

        <FooterMobileSections categories={categories} />

        <p className="text-caption mt-8 hidden text-center text-xs font-medium lg:block">
          {footerLocationChip}
        </p>
      </Container>

      <FooterBottomBar />
    </footer>
  );
}