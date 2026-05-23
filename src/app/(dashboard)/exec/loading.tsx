import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <Skeleton className="h-7 w-40" />
      <Skeleton className="h-80 w-full" />
    </div>
  );
}
