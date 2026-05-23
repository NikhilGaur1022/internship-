import { AlertTriangle } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/empty-state";
import { getProfile } from "@/lib/auth/session";
import { listBlockers } from "@/features/blockers/queries";
import { BlockersTabs } from "@/features/blockers/components/BlockersTabs";
import { BlockersTable } from "@/features/blockers/components/BlockersTable";
import { RaiseBlockerDialog } from "@/features/blockers/components/RaiseBlockerDialog";
import type { BlockerScope, BlockerStatus } from "@/features/blockers/types";

export default async function BlockersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const profile = await getProfile();
  const scope: BlockerScope = profile?.role === "intern" ? "mine" : "all";

  const statusFilter =
    status && ["open", "in_progress", "resolved"].includes(status)
      ? (status as BlockerStatus)
      : undefined;

  const rows = await listBlockers({ scope, status: statusFilter });

  return (
    <>
      <PageHeader
        title="Blockers"
        subtitle="Raise and track what's slowing you down."
        actions={<RaiseBlockerDialog />}
      />
      <BlockersTabs />
      {rows.length === 0 ? (
        <EmptyState
          icon={AlertTriangle}
          title="No blockers"
          description="Nothing matches this filter. Raise one if you're stuck."
        />
      ) : (
        <BlockersTable rows={rows} />
      )}
    </>
  );
}
