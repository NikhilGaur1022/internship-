"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { value: "pending", label: "Pending" },
  { value: "done", label: "Done" },
  { value: "all", label: "All" },
];

export function ReviewsTabs() {
  const pathname = usePathname();
  const params = useSearchParams();
  const current = params.get("tab") ?? "pending";

  return (
    <div className="mb-4 flex gap-1">
      {TABS.map((t) => (
        <Link
          key={t.value}
          href={`${pathname}?tab=${t.value}`}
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
