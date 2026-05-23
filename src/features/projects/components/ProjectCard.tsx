import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { ProjectStatusBadge, PriorityBadge } from "./badges";
import type { ProjectWithMeta } from "../types";

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
}

export function ProjectCard({ project }: { project: ProjectWithMeta }) {
  const pct = project.taskTotal ? Math.round((project.taskDone / project.taskTotal) * 100) : 0;

  return (
    <Link href={`/projects/${project.id}`}>
      <Card className="border-border bg-card transition-colors hover:border-primary/40 h-full">
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-medium leading-tight">{project.name}</h3>
            <ProjectStatusBadge status={project.status} />
          </div>
          {project.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">{project.description}</p>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{project.taskDone}/{project.taskTotal} tasks</span>
              <span>{pct}%</span>
            </div>
            <Progress value={pct} className="h-1.5" />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex -space-x-2">
              {project.members.slice(0, 4).map((m) => (
                <Avatar key={m.id} className="h-6 w-6 border border-card">
                  <AvatarFallback className="bg-secondary text-[10px]">
                    {initials(m.full_name)}
                  </AvatarFallback>
                </Avatar>
              ))}
              {project.members.length > 4 && (
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-card bg-secondary text-[10px]">
                  +{project.members.length - 4}
                </span>
              )}
            </div>
            <PriorityBadge priority={project.priority} />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
