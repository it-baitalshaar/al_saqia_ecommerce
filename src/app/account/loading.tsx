import { Skeleton } from "@/components/ui/skeleton";

export default function AccountLoading() {
  return (
    <div>
      <Skeleton className="mb-6 h-8 w-40" />
      <div className="grid gap-4 max-w-lg">
        <Skeleton className="h-5 w-16" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-5 w-16" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="mt-2 h-9 w-28" />
      </div>
    </div>
  );
}
