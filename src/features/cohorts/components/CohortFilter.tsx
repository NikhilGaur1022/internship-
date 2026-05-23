"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import type { CohortOption } from "../queries";

export function CohortFilter({ cohorts, current }: { cohorts: CohortOption[]; current?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const change = (value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (!value || value === "all") next.delete("cohort");
    else next.set("cohort", value);
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  return (
    <Select value={current ?? "all"} onValueChange={change}>
      <SelectTrigger size="sm" className="w-56">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All cohorts</SelectItem>
        {cohorts.map((c) => (
          <SelectItem key={c.id} value={c.id}>
            {c.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
