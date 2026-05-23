"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { UpdateStatus } from "../types";

const DECISIONS: { value: Exclude<UpdateStatus, "pending">; label: string }[] = [
  { value: "approved", label: "Approve" },
  { value: "needs_revision", label: "Needs revision" },
  { value: "rejected", label: "Reject" },
];

export function ReviewForm({ updateId }: { updateId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [points, setPoints] = useState(7);
  const [decision, setDecision] = useState<Exclude<UpdateStatus, "pending">>("approved");
  const [remarks, setRemarks] = useState("");

  async function submit() {
    if (remarks.trim().length < 1) {
      toast.error("Remarks are required");
      return;
    }
    setLoading(true);
    const { submitReview } = await import("../actions");
    const res = await submitReview({ update_id: updateId, decision, points, remarks: remarks.trim() });
    setLoading(false);
    if (!res.ok) return toast.error(res.error ?? "Failed to submit review");
    toast.success("Review submitted");
    router.push("/reviews");
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="points">Points</Label>
          <span className="text-sm font-medium tabular-nums">{points}/10</span>
        </div>
        <input
          id="points"
          type="range"
          min={0}
          max={10}
          step={1}
          value={points}
          onChange={(e) => setPoints(Number(e.target.value))}
          className="w-full accent-primary"
        />
      </div>

      <div className="space-y-2">
        <Label>Decision</Label>
        <RadioGroup
          value={decision}
          onValueChange={(v) => v && setDecision(v as Exclude<UpdateStatus, "pending">)}
        >
          {DECISIONS.map((d) => (
            <label key={d.value} className="flex items-center gap-2 text-sm cursor-pointer">
              <RadioGroupItem value={d.value} /> {d.label}
            </label>
          ))}
        </RadioGroup>
      </div>

      <div className="space-y-2">
        <Label htmlFor="remarks">Remarks</Label>
        <Textarea
          id="remarks"
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          rows={5}
          placeholder="Feedback for the intern…"
        />
      </div>

      <Button onClick={submit} disabled={loading} className="w-full">
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Submit review
      </Button>
    </div>
  );
}
