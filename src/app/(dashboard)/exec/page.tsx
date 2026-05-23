import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { getProfile } from "@/lib/auth/session";
import { getExecCards } from "@/features/exec/queries";
import { ExecCardStack } from "@/features/exec/components/ExecCardStack";

export default async function ExecPage() {
  const viewer = await getProfile();
  if (!viewer) redirect("/login");
  if (viewer.role !== "director") redirect("/dashboard");

  const cards = await getExecCards();

  return (
    <>
      <PageHeader title="Exec Review" subtitle="Quick-scan each intern, tag, and sign off." />
      <ExecCardStack cards={cards} />
    </>
  );
}
