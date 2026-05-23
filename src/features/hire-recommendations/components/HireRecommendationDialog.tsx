"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { submitHireRecommendation } from "../actions";
import { SIGNAL_META, type HireSignal } from "../signals";

const SIGNALS = Object.entries(SIGNAL_META) as [HireSignal, (typeof SIGNAL_META)[HireSignal]][];

export function HireRecommendationDialog({
  internId,
  internName,
}: {
  internId: string;
  internName: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [signal, setSignal] = useState<HireSignal>("hire");
  const [justification, setJustification] = useState("");

  const submit = async () => {
    setLoading(true);
    const res = await submitHireRecommendation({ intern_id: internId, signal, justification: justification.trim() });
    setLoading(false);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success("Recommendation saved");
    setOpen(false);
    router.refresh();
  };

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        Recommend
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hire recommendation · {internName}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Signal</Label>
              <div className="grid grid-cols-2 gap-2">
                {SIGNALS.map(([key, meta]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSignal(key)}
                    className={cn(
                      "rounded-md border px-3 py-2 text-sm transition-colors",
                      signal === key
                        ? "border-primary bg-primary/10 text-foreground"
                        : "border-border text-muted-foreground hover:border-foreground/30",
                    )}
                  >
                    {meta.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="hr-just">Justification</Label>
              <Textarea
                id="hr-just"
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
                rows={4}
                placeholder="Evidence-based reasoning (min 20 characters)…"
              />
              <p className="text-xs text-muted-foreground">{justification.trim().length}/20 min</p>
            </div>
            <Button onClick={submit} disabled={loading} className="w-full">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save recommendation
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
