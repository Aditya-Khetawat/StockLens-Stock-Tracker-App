import type { ConcentrationLevel } from "@/lib/portfolio/concentration";
import { cn } from "@/lib/utils";

const LEVELS = ["LOW", "MEDIUM", "HIGH"] as const;
const LABEL: Record<ConcentrationLevel, string> = { LOW: "Low", MEDIUM: "Medium", HIGH: "High" };
/** The rule behind each level, from concentrationLevel(). */
const RULE: Record<ConcentrationLevel, string> = {
  LOW: "No position above 25% of the account",
  MEDIUM: "Largest position between 25% and 40% of the account",
  HIGH: "Largest position above 40% of the account",
};

/**
 * Concentration risk as a three-step meter. Caution amber, never market green
 * or red: concentration is a caution, not a price move.
 */
export default function ConcentrationMeter({
  level,
  className,
}: {
  level: ConcentrationLevel;
  className?: string;
}) {
  const step = LEVELS.indexOf(level);
  return (
    <div className={cn("flex flex-col", className)}>
      <p className="caption">Concentration risk</p>
      <p className={cn("mt-1 text-lg font-semibold tracking-tight", level === "LOW" ? "text-fg" : "text-warning")}>
        {LABEL[level]}
      </p>
      <div className="mt-2 flex gap-1" aria-hidden="true">
        {LEVELS.map((l, i) => (
          <span
            key={l}
            className={cn("h-1.5 flex-1 rounded-full", i > step ? "bg-raised" : level === "LOW" ? "bg-fg-muted" : "bg-warning")}
          />
        ))}
      </div>
      <p className="mt-2 text-xs leading-relaxed text-fg-subtle">{RULE[level]}</p>
    </div>
  );
}
