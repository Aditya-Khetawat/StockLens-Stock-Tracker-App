import { cn } from "@/lib/utils";

// Four rising gold bars with one light trend line, on a 32-unit grid. The
// line's halo is the canvas colour, so it reads as passing in front of the bars.
const BARS = [
  [3, 21, 8],
  [10, 16, 13],
  [17, 11, 18],
  [24, 5, 24],
] as const;
const TREND = "2,23 10,16.5 17,19.5 29.5,7";

/** The StockLens mark on its own, for places too small for the wordmark. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      {BARS.map(([x, y, h]) => (
        <rect key={x} x={x} y={y} width="5" height={h} rx="1.4" fill="var(--color-brand)" />
      ))}
      <polyline points={TREND} fill="none" stroke="var(--color-canvas)" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={TREND} fill="none" stroke="var(--color-fg)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * The StockLens logo: the mark and the wordmark in Geist, the app's own
 * typeface. Size it with font size; the mark scales with the text.
 */
export default function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-[0.28em] leading-none", className)}>
      <LogoMark className="h-[1.15em] w-auto shrink-0" />
      <span className="font-semibold tracking-[-0.035em] text-fg">StockLens</span>
    </span>
  );
}
