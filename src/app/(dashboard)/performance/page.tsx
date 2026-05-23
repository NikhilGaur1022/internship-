import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { getProfile } from "@/lib/auth/session";
import { getPerformanceSnapshot } from "@/features/performance/queries";
import { PerformanceView } from "@/features/performance/components/PerformanceView";
import { getCheckinsForIntern } from "@/features/checkins/queries";
import { InternCheckinSummary } from "@/features/checkins/components/InternCheckinSummary";
import { getSkillRadar } from "@/features/interns/queries";
import { SkillRadarCard } from "@/features/interns/components/SkillRadarCard";
import { getCohortPeers, listPeerReviewsForSubject } from "@/features/peer-reviews/queries";
import { GiveFeedbackCard } from "@/features/peer-reviews/components/GiveFeedbackCard";
import { PeerReviewsCard } from "@/features/peer-reviews/components/PeerReviewsCard";
import { getEngagementHeatmap } from "@/features/performance/engagement-queries";
import { EngagementHeatmap } from "@/features/performance/components/EngagementHeatmap";

export default async function PerformancePage() {
  const profile = await getProfile();
  if (!profile) redirect("/login");

  const [snapshot, checkins, radar, peers, peerReviews, engagement] = await Promise.all([
    getPerformanceSnapshot(profile.id),
    getCheckinsForIntern(profile.id),
    getSkillRadar(profile.id),
    getCohortPeers(),
    listPeerReviewsForSubject(profile.id, false),
    getEngagementHeatmap(profile.id),
  ]);

  return (
    <>
      <PageHeader title="My Performance" subtitle="Your scores, trend, and feedback." />
      <div className="space-y-6">
        <PerformanceView snapshot={snapshot} />
        <EngagementHeatmap data={engagement} />
        <SkillRadarCard radar={radar} />
        <div className="grid gap-6 lg:grid-cols-2">
          <GiveFeedbackCard self={{ id: profile.id, name: profile.full_name }} peers={peers} />
          <PeerReviewsCard reviews={peerReviews} />
        </div>
        <InternCheckinSummary checkins={checkins} />
      </div>
    </>
  );
}
