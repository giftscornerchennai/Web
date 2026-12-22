import Link from "next/link";
import type { Category } from "@/types/catalog";
import { categoryImageAlt } from "@/lib/seo/category-seo";
import { ImageWatermark } from "@/components/ui/ImageWatermark";
import { cn } from "@/lib/cn";

type CategoryCardProps = {
  category: Category;
};

const imageZoomOnHover =
  "origin-center motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-105";

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link
      href={`/category/${category.slug}`}
      className={cn(
        "group block min-w-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary",
      )}
    >
      <article className="overflow-hidden rounded-[20px] border border-brand-border bg-brand-card p-2.5 shadow-brand-soft sm:p-3">
        <div className="relative isolate aspect-[4/5] overflow-hidden rounded-[14px] bg-brand-muted sm:aspect-[5/4]">
          {category.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <>
              <img
                src={category.imageUrl}
                alt={categoryImageAlt(category.slug, category.name)}
                className={cn("h-full w-full object-cover", imageZoomOnHover)}
              />
              <ImageWatermark />
            </>
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-brand-muted to-brand-border text-brand-primary">
              <span className="text-3xl font-semibold opacity-40 sm:text-4xl" aria-hidden>
                {category.name.charAt(0)}
              </span>
            </div>
          )}
        </div>
        <div className="px-1 pb-1 pt-3 sm:px-1.5 sm:pt-3.5">
          <h3 className="line-clamp-2 text-base font-bold text-brand-text group-hover:text-brand-primary sm:text-lg">
            {category.name}
          </h3>
          {category.description ? (
            <p className="text-caption mt-1 line-clamp-2 text-xs sm:text-sm">{category.description}</p>
          ) : null}
        </div>
      </article>
    </Link>
  );
}