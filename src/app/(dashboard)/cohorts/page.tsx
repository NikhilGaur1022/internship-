import { redirect } from "next/navigation";
import Link from "next/link";
import { Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { getProfile } from "@/lib/auth/session";
import { getCohorts, getCohortGrid } from "@/features/cohorts/queries";
import { CohortGrid } from "@/features/cohorts/components/CohortGrid";
import { CohortFilter } from "@/features/cohorts/components/CohortFilter";

export default async function CohortsPage({
  searchParams,
}: {
  searchParams: Promise<{ cohort?: string }>;
}) {
  const viewer = await getProfile();
  if (!viewer) redirect("/login");
  if (viewer.role !== "director") redirect("/dashboard");

  const { cohort } = await searchParams;

  const [cohorts, tiles] = await Promise.all([getCohorts(), getCohortGrid(cohort)]);

  return (
    <>
      <PageHeader title="Cohorts" subtitle="Traffic-light view by 2-week performance trend." />
      <div className="mb-4 flex items-center gap-3">
        <CohortFilter cohorts={cohorts} current={cohort} />
        {cohort && (
          <Button variant="outline" size="sm" render={<Link href={`/cohorts/${cohort}/milestones`} />}>
            <Flag className="mr-2 h-4 w-4" /> Milestones
          </Button>
        )}
      </div>
      <CohortGrid tiles={tiles} />
    </>
  );
}
