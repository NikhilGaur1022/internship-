"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { submitPeerReview } from "../actions";

const SLIDERS = [
  { key: "technical_rating", label: "Technical" },
  { key: "collaboration_rating", label: "Collaboration" },
] as const;

type RatingKey = (typeof SLIDERS)[number]["key"];

export function PeerReviewDialog({
  subjectId,
  subjectName,
  isSelf,
  triggerLabel = "Review",
}: {
  subjectId: string;
  subjectName: string;
  isSelf?: boolean;
  triggerLabel?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ratings, setRatings] = useState<Record<RatingKey, number>>({
    technical_rating: 3,
    collaboration_rating: 3,
  });
  const [comments, setComments] = useState("");

  const submit = async () => {
    setLoading(true);
    const res = await submitPeerReview({ subject_id: subjectId, ...ratings, comments: comments.trim() });
    setLoading(false);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success("Feedback submitted");
    setOpen(false);
    router.refresh();
  };

  return (
    <>
      <Button size="sm" variant={isSelf ? "default" : "outline"} onClick={() => setOpen(true)}>
        {triggerLabel}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isSelf ? "Self review" : `Review · ${subjectName}`}</DialogTitle>
          </DialogHeader>
          <div className="space-y-5">
            {SLIDERS.map((s) => (
              <div key={s.key} className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor={s.key}>{s.label}</Label>
                  <span className="text-sm font-medium tabular-nums">{ratings[s.key]}/5</span>
                </div>
                <input
                  id={s.key}
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={ratings[s.key]}
                  onChange={(e) => setRatings((r) => ({ ...r, [s.key]: Number(e.target.value) }))}
                  className="w-full accent-primary"
                />
              </div>
            ))}
            <div className="space-y-2">
              <Label htmlFor="pr-comments">Comments</Label>
              <Textarea
                id="pr-comments"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                rows={3}
                placeholder={isSelf ? "Reflect on your strengths and growth areas…" : "Specific, constructive feedback…"}
              />
            </div>
            <Button onClick={submit} disabled={loading} className="w-full">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Submit
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
