import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getProfile } from "@/lib/auth/session";
import { getProject, listProjectTasks } from "@/features/projects/queries";
import { ProjectStatusBadge, PriorityBadge } from "@/features/projects/components/badges";
import { KanbanBoard } from "@/features/projects/components/KanbanBoard";
import { NewTaskDialog } from "@/features/projects/components/NewTaskDialog";
import { DeleteProjectButton } from "@/features/projects/components/DeleteProjectButton";

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const [project, tasks, profile] = await Promise.all([
    getProject(projectId),
    listProjectTasks(projectId),
    getProfile(),
  ]);

  if (!project) notFound();

  const pct = project.taskTotal ? Math.round((project.taskDone / project.taskTotal) * 100) : 0;
  const canManage = profile?.role === "manager" || profile?.role === "director";

  return (
    <>
      <Link
        href="/projects"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Projects
      </Link>

      <PageHeader
        title={project.name}
        subtitle={project.description ?? undefined}
        actions={
          <div className="flex items-center gap-2">
            <ProjectStatusBadge status={project.status} />
            <PriorityBadge priority={project.priority} />
            <NewTaskDialog projectId={project.id} members={project.members} />
            {canManage && <DeleteProjectButton projectId={project.id} projectName={project.name} />}
          </div>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-6">
        <div className="min-w-48 space-y-1.5">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{project.taskDone}/{project.taskTotal} tasks done</span>
            <span>{pct}%</span>
          </div>
          <Progress value={pct} className="h-1.5" />
        </div>
        <div className="flex -space-x-2">
          {project.members.map((m) => (
            <Avatar key={m.id} className="h-7 w-7 border border-card" title={m.full_name}>
              <AvatarFallback className="bg-secondary text-[10px]">
                {initials(m.full_name)}
              </AvatarFallback>
            </Avatar>
          ))}
        </div>
      </div>

      <KanbanBoard tasks={tasks} members={project.members} projectId={project.id} />
    </>
  );
}
