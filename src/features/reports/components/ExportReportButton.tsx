"use client";

import { FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ExportReportButton({ internId }: { internId: string }) {
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => window.open(`/api/reports/${internId}`, "_blank", "noopener")}
    >
      <FileDown className="mr-2 h-4 w-4" /> Export report
    </Button>
  );
}
