import Link from "next/link";
import type { Category } from "@/types/catalog";
import { Card } from "@/components/ui/Card";

type CategoryCardProps = {
  category: Category;
};

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link
      href={`/category/${category.slug}`}
      className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
    >
      <Card padding="none" className="overflow-hidden transition-shadow group-hover:shadow-md">
        <div className="relative aspect-[5/4] bg-brand-muted">
          {category.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={category.imageUrl}
              alt={`${category.name} return gifts`}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-brand-muted to-brand-border text-brand-primary">
              <span className="text-4xl font-semibold opacity-40" aria-hidden>
                {category.name.charAt(0)}
              </span>
            </div>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-brand-text group-hover:text-brand-primary">
            {category.name}
          </h3>
          {category.description ? (
            <p className="text-caption mt-1 line-clamp-2">{category.description}</p>
          ) : null}
        </div>
      </Card>
    </Link>
  );
}