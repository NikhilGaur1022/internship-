import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { format } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { UpdateStatusBadge } from "@/features/daily-updates/components/UpdateStatusBadge";
import type { ReviewQueueRow } from "../types";

function dateLabel(d: string | null) {
  return d ? format(new Date(d), "MMM d") : "—";
}

export function ReviewQueue({ rows }: { rows: ReviewQueueRow[] }) {
  return (
    <>
      {/* Desktop table */}
      <div className="hidden md:block rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Intern</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Summary</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-medium">{r.intern?.full_name ?? "—"}</TableCell>
                <TableCell className="text-muted-foreground">{dateLabel(r.for_date)}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{r.work_done}</TableCell>
                <TableCell><UpdateStatusBadge status={r.status} /></TableCell>
                <TableCell className="text-right">
                  <Button render={<Link href={`/reviews/${r.id}`} />} variant="ghost" size="sm">
                    {r.reviewed ? "View" : "Review"} <ArrowRight className="ml-1 h-3.5 w-3.5" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile cards */}
      <div className="space-y-2 md:hidden">
        {rows.map((r) => (
          <Link
            key={r.id}
            href={`/reviews/${r.id}`}
            className="block rounded-lg border border-border bg-card p-3"
          >
            <div className="flex items-center justify-between">
              <span className="font-medium">{r.intern?.full_name ?? "—"}</span>
              <UpdateStatusBadge status={r.status} />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{dateLabel(r.for_date)}</p>
            <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{r.work_done}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
