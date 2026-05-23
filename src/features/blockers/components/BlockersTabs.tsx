"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "all", label: "All" },
];

export function BlockersTabs() {
  const pathname = usePathname();
  const params = useSearchParams();
  const current = params.get("status") ?? "open";

  return (
    <div className="mb-4 flex gap-1">
      {TABS.map((t) => (
        <Link
          key={t.value}
          href={`${pathname}?status=${t.value}`}
          className={cn(
            "rounded-md px-3 py-1.5 text-sm transition-colors",
            current === t.value
              ? "bg-secondary text-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {t.label}
        </Link>
      ))}
    </div>
  );
}
