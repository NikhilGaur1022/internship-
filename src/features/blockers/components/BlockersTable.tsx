import { format } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { BlockerStatusControl } from "./BlockerStatusControl";
import type { BlockerRow } from "../types";

export function BlockersTable({ rows }: { rows: BlockerRow[] }) {
  return (
    <>
      {/* Desktop */}
      <div className="hidden md:block rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Raised by</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((b) => (
              <TableRow key={b.id}>
                <TableCell>
                  <p className="font-medium">{b.title}</p>
                  <p className="max-w-md truncate text-xs text-muted-foreground">{b.description}</p>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="capitalize">{b.type}</Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">{b.raiser?.full_name ?? "—"}</TableCell>
                <TableCell className="text-muted-foreground">
                  {b.created_at ? format(new Date(b.created_at), "MMM d") : "—"}
                </TableCell>
                <TableCell>
                  <BlockerStatusControl id={b.id} status={b.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile */}
      <div className="space-y-2 md:hidden">
        {rows.map((b) => (
          <div key={b.id} className="rounded-lg border border-border bg-card p-3">
            <div className="flex items-start justify-between gap-2">
              <p className="font-medium">{b.title}</p>
              <Badge variant="secondary" className="capitalize shrink-0">{b.type}</Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{b.description}</p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{b.raiser?.full_name ?? "—"}</span>
              <BlockerStatusControl id={b.id} status={b.status} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
