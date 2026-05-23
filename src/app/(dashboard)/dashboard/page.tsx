import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { getProfile, getSession } from "@/lib/auth/session";
import { getTodayUpdateForUser } from "@/features/daily-updates/queries";
import { getInternsNeedingAttention } from "@/features/risk-flags/queries";
import { NeedsAttentionBanner } from "@/features/risk-flags/components/NeedsAttentionBanner";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const [profile, user] = await Promise.all([getProfile(), getSession()]);
  const today = user && profile?.role === "intern" ? await getTodayUpdateForUser(user.id) : null;
  const needsUpdate = profile?.role === "intern" && !today;
  const atRisk = profile?.role === "director" ? await getInternsNeedingAttention() : [];

  return (
    <>
      <PageHeader
        title={`Welcome, ${profile?.full_name.split(" ")[0] ?? ""}`}
        subtitle="Role-aware dashboard widgets land in Phase 5+."
      />
      {profile?.role === "director" && (
        <div className="mb-4">
          <NeedsAttentionBanner interns={atRisk} />
        </div>
      )}
      {needsUpdate && (
        <div className="flex items-center justify-between gap-4 rounded-lg border border-warning/30 bg-warning/10 px-4 py-3">
          <div className="flex items-center gap-3">
            <ClipboardList className="h-5 w-5 text-warning" />
            <div>
              <p className="text-sm font-medium">You haven&apos;t submitted today&apos;s update</p>
              <p className="text-xs text-muted-foreground">Log your progress to keep your streak.</p>
            </div>
          </div>
          <Button render={<Link href="/daily-updates" />} size="sm">
            Submit now
          </Button>
        </div>
      )}
    </>
  );
}
