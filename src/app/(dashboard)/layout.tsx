import { requireAuth, getProfile } from "@/lib/auth/session";
import { ProfileProvider } from "@/features/auth/profile-context";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { redirect } from "next/navigation";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireAuth();
  const profile = await getProfile();
  if (!profile) redirect("/login");

  return (
    <ProfileProvider profile={profile}>
      <div className="min-h-screen bg-background">
        <Sidebar />
        <div className="pl-[220px]">
          <Topbar />
          <main className="p-6">{children}</main>
        </div>
      </div>
    </ProfileProvider>
  );
}
