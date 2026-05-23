import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, LinkIcon, Paperclip, Clock } from "lucide-react";
import { format } from "date-fns";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/session";
import { getUpdateForReview } from "@/features/reviews/queries";
import { ReviewForm } from "@/features/reviews/components/ReviewForm";
import { UpdateStatusBadge } from "@/features/daily-updates/components/UpdateStatusBadge";

export default async function ReviewDetailPage({
  params,
}: {
  params: Promise<{ updateId: string }>;
}) {
  await requireRole(["manager", "director"]);
  const { updateId } = await params;
  const update = await getUpdateForReview(updateId);
  if (!update) notFound();

  const alreadyReviewed = !!update.review;

  return (
    <>
      <Link
        href="/reviews"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Reviews
      </Link>

      <PageHeader
        title={`Review · ${update.intern?.full_name ?? "Intern"}`}
        subtitle={update.for_date ? format(new Date(update.for_date), "EEEE, MMM d") : undefined}
        actions={<UpdateStatusBadge status={update.status} />}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: submission (read-only) */}
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="text-base">Submission</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            {update.task && (
              <p className="text-xs text-muted-foreground">Task: {update.task.title}</p>
            )}
            <div>
              <p className="mb-1 text-xs font-medium text-muted-foreground">Work done</p>
              <p className="whitespace-pre-wrap">{update.work_done}</p>
            </div>
            {update.next_day_plan && (
              <div>
                <p className="mb-1 text-xs font-medium text-muted-foreground">Tomorrow</p>
                <p className="whitespace-pre-wrap">{update.next_day_plan}</p>
              </div>
            )}
            {update.hours_spent != null && (
              <p className="flex items-center gap-1.5 text-muted-foreground">
                <Clock className="h-3.5 w-3.5" /> {update.hours_spent}h
              </p>
            )}
            {update.update_links.length > 0 && (
              <div className="space-y-1">
                {update.update_links.map((l) => (
                  <a key={l.id} href={l.url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-primary hover:underline">
                    <LinkIcon className="h-3.5 w-3.5" /> {l.label || l.url}
                  </a>
                ))}
              </div>
            )}
            {update.update_attachments.length > 0 && (
              <div className="space-y-1 text-muted-foreground">
                {update.update_attachments.map((a) => (
                  <span key={a.id} className="flex items-center gap-1.5">
                    <Paperclip className="h-3.5 w-3.5" /> {a.file_name}
                  </span>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right: review form or existing review */}
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="text-base">
              {alreadyReviewed ? "Review" : "Submit Review"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {alreadyReviewed ? (
              <div className="space-y-3 text-sm">
                <p className="text-lg font-semibold">{update.review!.points}/10 points</p>
                <UpdateStatusBadge status={update.review!.decision} />
                <p className="whitespace-pre-wrap text-muted-foreground">{update.review!.remarks}</p>
              </div>
            ) : (
              <ReviewForm updateId={update.id} />
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
