import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { getProfile } from "@/lib/auth/session";
import { getAssignedInterns } from "@/features/checkins/queries";
import { CheckinsList } from "@/features/checkins/components/CheckinsList";

export default async function CheckinsPage() {
  const viewer = await getProfile();
  if (!viewer) redirect("/login");
  if (viewer.role !== "manager" && viewer.role !== "director") redirect("/dashboard");

  const interns = await getAssignedInterns();

  return (
    <>
      <PageHeader title="Weekly Check-ins" subtitle="Rate your assigned interns each week." />
      <CheckinsList interns={interns} />
    </>
  );
}
