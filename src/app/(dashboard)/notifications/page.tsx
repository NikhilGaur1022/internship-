import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { getSession } from "@/lib/auth/session";
import { listNotifications } from "@/features/notifications/queries";
import { NotificationsList } from "@/features/notifications/components/NotificationsList";

export default async function NotificationsPage() {
  const user = await getSession();
  if (!user) redirect("/login");

  const notifications = await listNotifications();

  return (
    <>
      <PageHeader title="Notifications" subtitle="Recent activity and requests." />
      <NotificationsList notifications={notifications} />
    </>
  );
}
