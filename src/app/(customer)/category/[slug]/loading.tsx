import { Container } from "@/components/ui/Container";
import { ShopLoading } from "@/components/customer/ShopLoading";
import { Skeleton } from "@/components/ui/Skeleton";

export default function CategoryLoading() {
  return (
    <main id="main-content">
      <Container className="pb-6 pt-10 sm:pt-12">
        <Skeleton className="h-4 w-56" />
        <Skeleton className="mt-4 h-9 w-full max-w-md" />
        <Skeleton className="mt-3 h-16 w-full max-w-2xl" />
        <Skeleton className="mt-6 h-10 w-full max-w-xl" />
      </Container>
      <Container className="pb-12">
        <ShopLoading />
      </Container>
    </main>
  );
}