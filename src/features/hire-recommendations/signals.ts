export type HireSignal = "strong_hire" | "hire" | "lean_no" | "no_hire";

export const SIGNAL_META: Record<HireSignal, { label: string; color: "green" | "blue" | "amber" | "red" }> = {
  strong_hire: { label: "Strong hire", color: "green" },
  hire: { label: "Hire", color: "blue" },
  lean_no: { label: "Lean no", color: "amber" },
  no_hire: { label: "No hire", color: "red" },
};
