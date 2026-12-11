export type ConcentrationLevel = "LOW" | "MEDIUM" | "HIGH";

/** Concentration risk from the largest position's share of total equity, in percent. */
export function concentrationLevel(largestPositionPct: number): ConcentrationLevel {
  if (largestPositionPct > 40) return "HIGH";
  if (largestPositionPct > 25) return "MEDIUM";
  return "LOW";
}
