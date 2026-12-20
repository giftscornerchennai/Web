import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { allProductsLabel, siteConfig } from "@/config/site";
import { getStorefrontCategoriesSafe } from "@/services/storefront.service";

export async function CustomerFooter() {
  const categories = await getStorefrontCategoriesSafe();

  return (
    <footer className="mt-auto border-t border-brand-border bg-brand-card">
      <Container className="py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-semibold text-brand-text">{siteConfig.legalName}</p>
            <p className="text-caption mt-2 max-w-xs">{siteConfig.tagline}</p>
            <p className="mt-3 text-sm">
              <a
                href={siteConfig.whatsAppUrl}
                className="font-medium text-brand-primary hover:underline"
              >
                WhatsApp {siteConfig.phoneDisplay}
              </a>
            </p>
            <p className="mt-1 text-sm">
              <a
                href={siteConfig.instagramUrl}
                className="text-brand-text-muted hover:text-brand-primary"
                rel="noopener noreferrer"
                target="_blank"
              >
                Instagram {siteConfig.instagramHandle}
              </a>
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-brand-text">{allProductsLabel}</p>
            <ul className="mt-2 space-y-1 text-sm">
              <li>
                <Link href="/shop" className="text-brand-text-muted hover:text-brand-primary">
                  {allProductsLabel}
                </Link>
              </li>
              <li>
                <Link
                  href="/categories"
                  className="text-brand-text-muted hover:text-brand-primary"
                >
                  Categories
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-brand-text">Categories</p>
            <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto text-sm">
              {categories.slice(0, 8).map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="text-brand-text-muted hover:text-brand-primary"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-brand-text">Company</p>
            <ul className="mt-2 space-y-1 text-sm">
              <li>
                <Link href="/about" className="text-brand-text-muted hover:text-brand-primary">
                  About us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-brand-text-muted hover:text-brand-primary">
                  Contact
                </Link>
              </li>
              <li>
                <span className="text-brand-text-muted">Privacy policy — coming soon</span>
              </li>
              <li>
                <span className="text-brand-text-muted">Terms — coming soon</span>
              </li>
            </ul>
          </div>
        </div>
        <p className="text-caption mt-8 border-t border-brand-border pt-6">
          © {new Date().getFullYear()} {siteConfig.name}. Thoughtful return gifts from Chennai.
        </p>
      </Container>
    </footer>
  );
}