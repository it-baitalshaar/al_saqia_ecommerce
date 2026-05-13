import { Skeleton } from "@/components/ui/skeleton";
import { Container } from "@/components/layout/Container";

export default function ProductDetailLoading() {
  return (
    <Container className="py-8">
      <Skeleton className="mb-6 h-4 w-64" />
      <div className="grid gap-8 md:grid-cols-2">
        <Skeleton className="aspect-square w-full rounded-lg" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-7 w-24" />
          <Skeleton className="h-20 w-full" />
          <div className="flex gap-2">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-8 w-16 rounded-md" />
            ))}
          </div>
          <Skeleton className="mt-2 h-10 w-40" />
        </div>
      </div>
    </Container>
  );
}
