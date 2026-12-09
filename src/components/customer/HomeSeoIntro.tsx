import Link from "next/link";
import type { Category } from "@/types/catalog";
import { Container } from "@/components/ui/Container";

type HomeSeoIntroProps = {
  categories: Category[];
};

export function HomeSeoIntro({ categories }: HomeSeoIntroProps) {
  const highlights = [
    {
      title: "Wedding return gifts",
      body: "Elegant favours for receptions and family functions, with custom names and packaging.",
    },
    {
      title: "Baby shower return gifts",
      body: "Thoughtful hampers and keepsakes your guests will cherish.",
    },
    {
      title: "Birthday & pooja return gifts",
      body: "From kids’ parties to temple events—options across budgets and MOQs.",
    },
  ];

  return (
    <Container as="section" className="border-b border-brand-border py-10 sm:py-12">
      <h1 className="text-display max-w-3xl text-2xl sm:text-3xl lg:text-4xl">
        Customised return gifts in Chennai
      </h1>
      <p className="text-lead mt-4 max-w-3xl text-base sm:text-lg">
        Giftscornerchennai helps you choose personalised and bulk return gifts for weddings, baby
        showers, birthdays, poojas and corporate events. Browse by category, add to cart, and send
        a WhatsApp enquiry—we confirm MOQ, quantity-based tier pricing and delivery for Chennai
        and across India.
      </p>
      <p className="text-caption mt-4 max-w-3xl text-sm">
        Looking for{" "}
        <Link href="/shop" className="font-medium text-brand-primary hover:underline">
          customised return gifts
        </Link>{" "}
        or budget-friendly party favours? Explore our{" "}
        <Link href="/shop" className="font-medium text-brand-primary hover:underline">
          full product catalogue
        </Link>{" "}
        for options across price points, including value picks for larger guest lists.
      </p>
      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        {highlights.map((item) => (
          <article key={item.title} className="rounded-xl border border-brand-border bg-brand-card p-4">
            <h2 className="text-lg font-semibold text-brand-text">{item.title}</h2>
            <p className="text-caption mt-2 text-sm">{item.body}</p>
          </article>
        ))}
      </div>
      {categories.length > 0 ? (
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-brand-text">Popular categories</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {categories.slice(0, 8).map((cat) => (
              <li key={cat.id}>
                <Link
                  href={`/category/${cat.slug}`}
                  className="inline-flex rounded-lg border border-brand-border bg-brand-muted/50 px-3 py-1.5 text-sm font-medium text-brand-text hover:border-brand-primary hover:text-brand-primary"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/categories"
                className="inline-flex rounded-lg px-3 py-1.5 text-sm font-semibold text-brand-primary hover:underline"
              >
                All categories
              </Link>
            </li>
          </ul>
        </div>
      ) : null}
    </Container>
  );
}