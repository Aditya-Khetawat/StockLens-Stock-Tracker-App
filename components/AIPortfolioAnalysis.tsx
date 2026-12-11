"use client";

import { useState } from "react";
import { Gauge, ListChecks, Loader2, PieChart, RefreshCw, ShieldAlert, Sparkles } from "lucide-react";
import ConcentrationMeter from "@/components/ConcentrationMeter";
import { Skeleton } from "@/components/Skeleton";
import type { ConcentrationLevel } from "@/lib/portfolio/concentration";
import { cn } from "@/lib/utils";

interface ReviewBasis {
  cashAllocationPct: number;
  largestPosition: { symbol: string; allocationPct: number } | null;
  sectorBreakdown: { sector: string; allocationPct: number }[];
  riskHistoryDays: number;
  riskHistoryDaysRequired: number;
}

interface GeminiAnalysis {
  summary: string;
  riskAnalysis: string;
  diversification: string;
  suggestions: string[];
  concentrationRiskLevel?: ConcentrationLevel;
  basis?: ReviewBasis;
}

const SERIES = Array.from({ length: 6 }, (_, i) => `var(--color-series-${i + 1})`);
const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });
const pct = (n: number) => `${n.toFixed(1)}%`;

/** What a review covers, shown before the first one is generated. */
const COVERS = [
  { icon: Gauge, title: "Concentration and cash", body: "How much rides on your largest position, and how much sits idle." },
  { icon: PieChart, title: "Sector spread", body: "Whether your holdings lean on one part of the market." },
  { icon: ListChecks, title: "What to look at next", body: "A short list of things worth considering, never orders." },
];

/** On-demand AI review of the portfolio, presented as a structured brief. */
export default function AIPortfolioAnalysis({ hasPositions = true }: { hasPositions?: boolean }) {
  const [analysis, setAnalysis] = useState<GeminiAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedAt, setGeneratedAt] = useState<Date | null>(null);

  async function fetchAnalysis() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/portfolio/ai-analysis");
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(
          response.status === 400
            ? "Buy at least one stock first: the review analyses your open positions."
            : data?.error ?? "The analysis could not be generated. Please try again.",
        );
        return;
      }
      setAnalysis(data as GeminiAnalysis);
      setGeneratedAt(new Date());
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  const level = analysis?.concentrationRiskLevel;
  const basis = analysis?.basis;

  return (
    <section aria-labelledby="ai-heading" className="sheet overflow-hidden">
      <div className="sheet-head">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand/12 text-brand">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 id="ai-heading" className="sheet-title">
              AI portfolio review
            </h2>
            <p className="text-xs text-fg-subtle">
              {generatedAt ? `Generated at ${time.format(generatedAt)} by Gemini` : "Risk, diversification and next steps, from your live positions"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={fetchAnalysis}
          disabled={loading || !hasPositions}
          className="btn-secondary"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : analysis ? (
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          )}
          {loading ? "Analysing…" : analysis ? "Refresh" : "Generate review"}
        </button>
      </div>

      <div aria-live="polite" aria-busy={loading}>
        {loading && !analysis ? (
          <div className="flex flex-col gap-5 p-5 md:p-6">
            <p className="flex items-center gap-2 text-sm text-fg-muted">
              <Loader2 className="h-4 w-4 animate-spin text-brand" aria-hidden="true" />
              Reading your positions and asking Gemini for a review…
            </p>
            <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_13rem]">
              <div className="flex flex-col gap-2.5">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-11/12" />
                <Skeleton className="h-4 w-3/5" />
              </div>
              <Skeleton className="h-16" />
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {[0, 1, 2, 3].map((n) => <Skeleton key={n} className="h-16" />)}
            </div>
          </div>
        ) : error ? (
          <div className="flex items-start gap-3 p-5">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
            <div className="flex flex-col gap-2">
              <p className="text-sm text-fg">{error}</p>
              {hasPositions && (
                <button type="button" onClick={fetchAnalysis} className="w-fit text-sm font-semibold text-brand hover:text-brand-bright">
                  Try again
                </button>
              )}
            </div>
          </div>
        ) : analysis ? (
          <div key={generatedAt?.getTime()} className={cn("flex flex-col", loading && "opacity-60 transition-opacity")}>
            {/* The verdict: Gemini's summary beside the concentration reading. */}
            <div className="grid animate-rise gap-6 p-5 md:grid-cols-[minmax(0,1fr)_13rem] md:gap-10 md:p-6">
              <p className="max-w-[68ch] text-base leading-relaxed text-pretty text-fg md:text-[1.0625rem]">
                {analysis.summary}
              </p>
              {level && (
                <ConcentrationMeter level={level} className="max-md:border-t max-md:border-line max-md:pt-5" />
              )}
            </div>

            {basis && <BasisStrip basis={basis} />}

            <div className="grid animate-rise border-t border-line [animation-delay:120ms] md:grid-cols-2">
              <Finding icon={ShieldAlert} title="Risk">
                {analysis.riskAnalysis}
              </Finding>
              <Finding icon={PieChart} title="Diversification" className="max-md:border-t md:border-l">
                {analysis.diversification}
              </Finding>
            </div>

            {analysis.suggestions.length > 0 && (
              <div className="animate-rise border-t border-line p-5 [animation-delay:180ms] md:p-6">
                <h3 className="text-sm font-semibold text-fg">Worth considering</h3>
                <ol className="mt-3 flex flex-col divide-y divide-line">
                  {analysis.suggestions.map((s, i) => (
                    <li key={i} className="flex gap-3 py-3 text-sm leading-relaxed text-fg-soft first:pt-0 last:pb-0">
                      <span className="figure mt-px flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-line bg-raised text-xs font-semibold text-fg">
                        {i + 1}
                      </span>
                      <span className="max-w-[80ch]">{s}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <p className="border-t border-line px-5 py-2.5 text-xs text-fg-subtle md:px-6">
              AI-generated from your paper portfolio. Educational only, not financial advice.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-5 p-5 md:p-6">
            <p className="max-w-[68ch] text-sm leading-relaxed text-fg-muted">
              {hasPositions
                ? "Gemini reads your live positions and writes a short brief. Every figure in it comes from your account; when there is not enough history for a metric, it says so."
                : "Your review becomes available once you own at least one stock."}
            </p>
            <ul className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-3">
              {COVERS.map(({ icon: Icon, title, body }) => (
                <li key={title} className="flex gap-3 bg-surface p-4">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-medium text-fg">{title}</p>
                    <p className="mt-0.5 text-[0.8125rem] leading-relaxed text-fg-subtle">{body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

/** The figures the review was written from, so every claim can be checked. */
function BasisStrip({ basis }: { basis: ReviewBasis }) {
  const sectors = basis.sectorBreakdown;
  const sectorTotal = sectors.reduce((sum, s) => sum + s.allocationPct, 0);
  const history = Math.min(basis.riskHistoryDays / Math.max(basis.riskHistoryDaysRequired, 1), 1);

  return (
    <div className="animate-rise border-t border-line [animation-delay:60ms]">
      <p className="caption px-5 pt-4 md:px-6">Figures the review was given</p>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 px-5 pt-3 pb-5 md:grid-cols-4 md:px-6">
        <div>
          <dt className="text-xs text-fg-subtle">Cash</dt>
          <dd className="figure mt-1 text-lg font-semibold text-fg">{pct(basis.cashAllocationPct)}</dd>
        </div>
        <div>
          <dt className="text-xs text-fg-subtle">Largest position</dt>
          <dd className="mt-1 flex items-baseline gap-2">
            {basis.largestPosition ? (
              <>
                <span className="font-mono text-base font-semibold text-fg">{basis.largestPosition.symbol}</span>
                <span className="figure text-sm text-fg-muted">{pct(basis.largestPosition.allocationPct)}</span>
              </>
            ) : (
              <span className="text-sm text-fg-muted">None</span>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-fg-subtle">Sectors</dt>
          <dd className="mt-1">
            <span className="figure text-lg font-semibold text-fg">{sectors.length}</span>
            {sectors[0] && (
              <span className="mt-0.5 block text-xs text-fg-muted">
                {sectors[0].sector} leads at <span className="figure">{pct(sectors[0].allocationPct)}</span>
              </span>
            )}
            {sectorTotal > 0 && (
              <span className="mt-2 flex h-1.5 gap-px overflow-hidden rounded-full" aria-hidden="true">
                {sectors.slice(0, 6).map((s, i) => (
                  <span key={s.sector} style={{ width: `${(s.allocationPct / sectorTotal) * 100}%`, background: SERIES[i] }} />
                ))}
              </span>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-fg-subtle">Risk history</dt>
          <dd className="mt-1">
            <span className="figure text-lg font-semibold text-fg">{basis.riskHistoryDays}</span>
            <span className="figure ml-1 text-sm text-fg-muted">of {basis.riskHistoryDaysRequired} days</span>
            <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-raised" aria-hidden="true">
              <span className="block h-full rounded-full bg-fg-muted" style={{ width: `${history * 100}%` }} />
            </span>
          </dd>
        </div>
      </dl>
    </div>
  );
}

function Finding({
  icon: Icon,
  title,
  className,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("border-line p-5 md:p-6", className)}>
      <h3 className="flex items-center gap-2 text-sm font-semibold text-fg">
        <Icon className="h-4 w-4 text-fg-muted" aria-hidden="true" />
        {title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-fg-soft">{children}</p>
    </div>
  );
}
