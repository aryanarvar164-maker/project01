import { Skeleton } from "@/components/ui/skeleton";

export function JobCardSkeleton() {
  return (
    <div className="relative overflow-hidden rounded-lg border border-wire bg-card pl-5 pr-4 py-4 sm:pl-6 sm:pr-5 sm:py-5">
      <span className="absolute left-0 top-0 h-full w-[3px] bg-wire" />
      <Skeleton className="h-4 w-3/4 sm:w-2/3" />
      <Skeleton className="mt-2 h-4 w-1/2 sm:w-1/3" />
      <div className="hairline mt-3.5 mb-3" />
      <Skeleton className="h-3 w-40" />
    </div>
  );
}
