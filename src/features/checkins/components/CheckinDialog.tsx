"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { submitWeeklyCheckin } from "../actions";

const SLIDERS = [
  { key: "technical_rating", label: "Technical" },
  { key: "communication_rating", label: "Communication" },
  { key: "ownership_rating", label: "Ownership" },
  { key: "learning_velocity_rating", label: "Learning velocity" },
] as const;

type RatingKey = (typeof SLIDERS)[number]["key"];

export function CheckinDialog({ internId, internName }: { internId: string; internName: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ratings, setRatings] = useState<Record<RatingKey, number>>({
    technical_rating: 3,
    communication_rating: 3,
    ownership_rating: 3,
    learning_velocity_rating: 3,
  });
  const [notes, setNotes] = useState("");

  const submit = async () => {
    setLoading(true);
    const res = await submitWeeklyCheckin({ intern_id: internId, ...ratings, notes: notes.trim() });
    setLoading(false);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success("Check-in submitted");
    setOpen(false);
    router.refresh();
  };

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        Check in
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Weekly check-in · {internName}</DialogTitle>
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
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Highlights, concerns, next focus…"
                rows={3}
              />
            </div>
            <Button onClick={submit} disabled={loading} className="w-full">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Submit check-in
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
