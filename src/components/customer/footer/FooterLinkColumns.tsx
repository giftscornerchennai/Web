import Link from "next/link";
import type { Category } from "@/types/catalog";
import {
  FOOTER_CATEGORY_PREVIEW_LIMIT,
  footerComboLinks,
  footerCompanyLinks,
  footerOccasionLinks,
} from "@/config/footer";
import { cn } from "@/lib/cn";

const linkClass = "text-brand-text-muted hover:text-brand-primary";

export function FooterOccasionColumn() {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold text-brand-text">Shop by occasion</p>
        <ul className="mt-3 space-y-2 text-sm">
          {footerOccasionLinks.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className={linkClass}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="text-sm font-semibold text-brand-text">Combos</p>
        <ul className="mt-3 space-y-2 text-sm">
          {footerComboLinks.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className={linkClass}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

type FooterCategoriesColumnProps = {
  categories: Category[];
};

export function FooterCategoriesColumn({ categories }: FooterCategoriesColumnProps) {
  const preview = categories.slice(0, FOOTER_CATEGORY_PREVIEW_LIMIT);

  return (
    <div>
      <p className="text-sm font-semibold text-brand-text">Categories</p>
      <ul className="mt-3 space-y-2 text-sm">
        {preview.map((cat) => (
          <li key={cat.id}>
            <Link href={`/category/${cat.slug}`} className={linkClass}>
              {cat.name}
            </Link>
          </li>
        ))}
      </ul>
      {categories.length > FOOTER_CATEGORY_PREVIEW_LIMIT ? (
        <Link href="/categories" className={cn("mt-3 inline-block text-sm font-medium", linkClass)}>
          View all categories
        </Link>
      ) : null}
    </div>
  );
}

export function FooterCompanyColumn() {
  return (
    <div>
      <p className="text-sm font-semibold text-brand-text">Company</p>
      <ul className="mt-3 space-y-2 text-sm">
        {footerCompanyLinks.map((item) => (
          <li key={item.label}>
            {"href" in item ? (
              <Link href={item.href} className={linkClass}>
                {item.label}
              </Link>
            ) : (
              <span className="text-brand-text-muted">{item.label} — coming soon</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}