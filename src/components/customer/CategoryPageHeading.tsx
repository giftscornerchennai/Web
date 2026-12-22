import { categorySeoForSlug } from "@/lib/seo/category-seo";
import { categoryPageH1 } from "@/lib/seo/metadata";

type CategoryPageHeadingProps = {
  name: string;
  slug: string;
};

export function CategoryPageHeading({ name, slug }: CategoryPageHeadingProps) {
  const curated = categorySeoForSlug(slug);
  const main = categoryPageH1({ name, slug });
  const accent = curated?.h1Accent;

  return (
    <h1 className="text-display text-3xl text-brand-text">
      {accent ? (
        <>
          {main}
          <span className="text-lg font-semibold leading-snug sm:text-xl md:text-2xl">
            {" "}
            – {accent}
          </span>
        </>
      ) : (
        main
      )}
    </h1>
  );
}