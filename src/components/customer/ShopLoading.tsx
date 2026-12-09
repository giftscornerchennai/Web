import { Skeleton } from "@/components/ui/Skeleton";

export function ShopLoading() {
  return (
    <div className="mt-8 space-y-6">
      <Skeleton className="h-24 w-full max-w-2xl" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="aspect-[4/3] w-full" />
        ))}
      </div>
    </div>
  );
}