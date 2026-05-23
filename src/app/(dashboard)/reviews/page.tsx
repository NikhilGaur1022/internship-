import { CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/empty-state";
import { requireRole } from "@/lib/auth/session";
import { listReviewableUpdates } from "@/features/reviews/queries";
import { ReviewsTabs } from "@/features/reviews/components/ReviewsTabs";
import { ReviewQueue } from "@/features/reviews/components/ReviewQueue";
import type { ReviewScope } from "@/features/reviews/types";

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  await requireRole(["manager", "director"]);
  const { tab } = await searchParams;
  const scope: ReviewScope = tab === "done" || tab === "all" ? tab : "pending";
  const rows = await listReviewableUpdates(scope);

  return (
    <>
      <PageHeader title="Reviews" subtitle="Review intern daily updates." />
      <ReviewsTabs />
      {rows.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="Nothing to review"
          description="No updates match this filter."
        />
      ) : (
        <ReviewQueue rows={rows} />
      )}
    </>
  );
}
