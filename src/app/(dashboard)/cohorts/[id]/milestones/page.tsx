import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { getProfile } from "@/lib/auth/session";
import { getMilestoneBoard } from "@/features/milestones/queries";
import { MilestoneBoard } from "@/features/milestones/components/MilestoneBoard";
import { NewMilestoneDialog } from "@/features/milestones/components/NewMilestoneDialog";

export default async function CohortMilestonesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const viewer = await getProfile();
  if (!viewer) redirect("/login");
  if (viewer.role !== "manager" && viewer.role !== "director") redirect("/dashboard");

  const board = await getMilestoneBoard(id);
  if (!board.cohort) notFound();

  const canManage = viewer.role === "manager" || viewer.role === "director";

  return (
    <>
      <Link
        href="/cohorts"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Cohorts
      </Link>
      <div className="mb-4 flex items-center justify-between">
        <PageHeader title={`${board.cohort.name} · Milestones`} subtitle="Checkpoint completion across the cohort." />
        {canManage && <NewMilestoneDialog cohortId={id} />}
      </div>
      <MilestoneBoard board={board} canMark={canManage} />
    </>
  );
}
