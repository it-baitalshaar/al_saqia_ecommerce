import { Skeleton } from "@/components/ui/skeleton";
import { Container } from "@/components/layout/Container";

export default function Loading() {
  return (
    <div className="flex flex-col">
      {/* Hero skeleton */}
      <section className="flex flex-col items-center justify-center gap-6 px-4 py-24 sm:py-32">
        <Skeleton className="h-12 w-80 sm:h-14 sm:w-96" />
        <Skeleton className="h-6 w-64" />
        <Skeleton className="h-9 w-32" />
      </section>

      {/* Featured Products skeleton */}
      <Container className="py-16">
        <Skeleton className="mb-8 h-8 w-48" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-square w-full rounded-lg" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      </Container>

      {/* Categories skeleton */}
      <Container className="py-16">
        <Skeleton className="mb-8 h-8 w-48" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-lg" />
          ))}
        </div>
      </Container>
    </div>
  );
}
