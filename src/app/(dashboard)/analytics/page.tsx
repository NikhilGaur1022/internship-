import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { getProfile } from "@/lib/auth/session";
import {
  getOrgKpis,
  getTeamComparison,
  getProjectHealth,
  getWorkload,
} from "@/features/analytics/queries";
import { AnalyticsTabs } from "@/features/analytics/components/AnalyticsTabs";

export default async function AnalyticsPage() {
  const viewer = await getProfile();
  if (!viewer) redirect("/login");
  if (viewer.role !== "director") redirect("/dashboard");

  const [kpis, team, projects, workload] = await Promise.all([
    getOrgKpis(),
    getTeamComparison(),
    getProjectHealth(),
    getWorkload(),
  ]);

  return (
    <>
      <PageHeader title="Analytics" subtitle="Org-wide intern performance and workload." />
      <AnalyticsTabs kpis={kpis} team={team} projects={projects} workload={workload} />
    </>
  );
}
