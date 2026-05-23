"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import { markNotificationRead, markAllNotificationsRead } from "../actions";
import { titleFor, messageFor, hrefFor } from "../meta";
import type { NotificationRow } from "../queries";

export function NotificationsList({ notifications }: { notifications: NotificationRow[] }) {
  const router = useRouter();
  const [items, setItems] = useState(notifications);
  const [pending, startTransition] = useTransition();
  const hasUnread = items.some((n) => !n.read_at);

  const open = async (n: NotificationRow) => {
    const href = hrefFor(n.kind, n.payload);
    if (!n.read_at) {
      setItems((xs) => xs.map((x) => (x.id === n.id ? { ...x, read_at: new Date().toISOString() } : x)));
      await markNotificationRead({ id: n.id });
    }
    router.push(href);
  };

  const markAll = () => {
    startTransition(async () => {
      const res = await markAllNotificationsRead();
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setItems((xs) => xs.map((x) => ({ ...x, read_at: x.read_at ?? new Date().toISOString() })));
      router.refresh();
    });
  };

  if (items.length === 0) {
    return <EmptyState icon={Bell} title="No notifications" description="You're all caught up." />;
  }

  return (
    <div className="space-y-3">
      {hasUnread && (
        <div className="flex justify-end">
          <Button variant="outline" size="sm" onClick={markAll} disabled={pending}>
            <CheckCheck className="mr-2 h-4 w-4" /> Mark all read
          </Button>
        </div>
      )}
      <Card className="border-border bg-card">
        <CardContent className="divide-y divide-border p-0">
          {items.map((n) => {
            const msg = messageFor(n.payload);
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => open(n)}
                className={cn(
                  "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-secondary/50",
                  !n.read_at && "bg-primary/5",
                )}
              >
                <span
                  className={cn(
                    "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                    n.read_at ? "bg-transparent" : "bg-primary",
                  )}
                />
                <span className="flex-1">
                  <span className="block text-sm font-medium">{titleFor(n.kind)}</span>
                  {msg && <span className="block text-sm text-muted-foreground">{msg}</span>}
                  {n.created_at && (
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
