import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { getProfile } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getPerformanceSnapshot } from "@/features/performance/queries";
import { PerformanceView } from "@/features/performance/components/PerformanceView";
import { getInternProfileSnapshot, getSkillRadar } from "@/features/interns/queries";
import { InternProfileCard } from "@/features/interns/components/InternProfileCard";
import { SkillRadarCard } from "@/features/interns/components/SkillRadarCard";
import { getInternMilestoneTimeline } from "@/features/milestones/queries";
import { InternMilestoneTimeline } from "@/features/milestones/components/InternMilestoneTimeline";
import { listPeerReviewsForSubject } from "@/features/peer-reviews/queries";
import { PeerReviewsCard } from "@/features/peer-reviews/components/PeerReviewsCard";
import { getEngagementHeatmap } from "@/features/performance/engagement-queries";
import { EngagementHeatmap } from "@/features/performance/components/EngagementHeatmap";
import { listHireRecommendations } from "@/features/hire-recommendations/queries";
import { HireRecommendationsPanel } from "@/features/hire-recommendations/components/HireRecommendationsPanel";
import { ExportReportButton } from "@/features/reports/components/ExportReportButton";

export default async function UserPerformancePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  const viewer = await getProfile();
  if (!viewer) redirect("/login");

  // own page → redirect to canonical
  if (viewer.id === userId) redirect("/performance");

  if (viewer.role !== "manager" && viewer.role !== "director") {
    redirect("/dashboard");
  }

  const supabase = await createServerSupabaseClient();
  const { data: target } = await supabase
    .from("profiles")
    .select("id, full_name")
    .eq("id", userId)
    .maybeSingle();
  if (!target) notFound();

  const [snapshot, profileSnapshot, milestones, radar, peerReviews, engagement, hireRecs] = await Promise.all([
    getPerformanceSnapshot(userId),
    getInternProfileSnapshot(userId),
    getInternMilestoneTimeline(userId),
    getSkillRadar(userId),
    listPeerReviewsForSubject(userId, true),
    getEngagementHeatmap(userId),
    listHireRecommendations(userId),
  ]);

  return (
    <>
      <Link
        href="/cohorts"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </Link>
      <div className="mb-4 flex items-start justify-between gap-4">
        <PageHeader title={target.full_name} subtitle="Performance overview." />
        <ExportReportButton internId={userId} />
      </div>
      <div className="space-y-6">
        <InternProfileCard snapshot={profileSnapshot} />
        <PerformanceView snapshot={snapshot} />
        <EngagementHeatmap data={engagement} />
        <div className="grid gap-6 lg:grid-cols-2">
          <SkillRadarCard radar={radar} />
          <InternMilestoneTimeline milestones={milestones} />
        </div>
        <PeerReviewsCard reviews={peerReviews} />
        <HireRecommendationsPanel
          internId={userId}
          internName={target.full_name}
          recommendations={hireRecs}
          canRecommend={viewer.role === "manager" || viewer.role === "director"}
        />
      </div>
    </>
  );
}
