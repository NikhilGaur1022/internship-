import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { getSession } from "@/lib/auth/session";
import {
  getTodayUpdateForUser,
  listUpdatesForUser,
  listAssignedTasks,
} from "@/features/daily-updates/queries";
import { DailyUpdateForm } from "@/features/daily-updates/components/DailyUpdateForm";
import { UpdateHistoryList } from "@/features/daily-updates/components/UpdateHistoryList";

export default async function DailyUpdatesPage() {
  const user = await getSession();
  if (!user) redirect("/login");

  const [today, updates, tasks] = await Promise.all([
    getTodayUpdateForUser(user.id),
    listUpdatesForUser(user.id),
    listAssignedTasks(user.id),
  ]);

  return (
    <>
      <PageHeader title="Daily Updates" subtitle="Log your daily progress." />
      <div className="grid gap-6 lg:grid-cols-2">
        <DailyUpdateForm tasks={tasks} alreadySubmitted={!!today} />
        <div>
          <h2 className="mb-3 text-sm font-medium text-muted-foreground">History</h2>
          <UpdateHistoryList updates={updates} />
        </div>
      </div>
    </>
  );
}
