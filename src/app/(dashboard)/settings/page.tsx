import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { getProfile } from "@/lib/auth/session";
import { ProfileForm } from "@/features/settings/components/ProfileForm";
import { AccountSection } from "@/features/settings/components/AccountSection";

export default async function SettingsPage() {
  const profile = await getProfile();
  if (!profile) redirect("/login");

  return (
    <>
      <PageHeader title="Settings" subtitle="Manage your profile and account." />
      <div className="grid gap-6 lg:grid-cols-2">
        <ProfileForm profile={profile} />
        <AccountSection />
      </div>
    </>
  );
}
