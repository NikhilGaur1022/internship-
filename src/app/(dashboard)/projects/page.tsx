import { FolderKanban } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/empty-state";
import { getProfile } from "@/lib/auth/session";
import { listProjects, listAssignableUsers } from "@/features/projects/queries";
import { ProjectCard } from "@/features/projects/components/ProjectCard";
import { ProjectFiltersBar } from "@/features/projects/components/ProjectFiltersBar";
import { NewProjectSheet } from "@/features/projects/components/NewProjectSheet";
import type { ProjectStatus } from "@/features/projects/types";

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const profile = await getProfile();
  const canCreate = profile?.role === "manager" || profile?.role === "director";

  const status = (["active", "completed", "on_hold"] as const).includes(
    sp.status as ProjectStatus
  )
    ? (sp.status as ProjectStatus)
    : undefined;

  const [projects, users] = await Promise.all([
    listProjects({ status, search: sp.q }),
    canCreate ? listAssignableUsers() : Promise.resolve([]),
  ]);

  return (
    <>
      <PageHeader
        title="Projects"
        subtitle="Track work across teams and interns."
        actions={canCreate ? <NewProjectSheet users={users} /> : undefined}
      />
      <ProjectFiltersBar />
      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects found"
          description={
            canCreate
              ? "Create your first project to get started."
              : "You are not a member of any projects yet."
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      )}
    </>
  );
}
