"use client";

import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  Gauge,
  ListChecks,
  LoaderCircle,
  PieChart,
  PlayCircle,
  RefreshCw,
  Save,
  Share2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";

import { CategoryDonut, Equivalents, useCountUp, WhereYouSit } from "@/components/charts";
import { YouTube } from "@/components/media";
import { ShareReport } from "@/components/share-report";
import { Button, buttonVariants } from "@/components/ui/button";
import { CATEGORY_VIDEOS } from "@/lib/media";

type Recommendation = { action: string; savingKgPerMonth?: number };
export type CalculationResult = {
  totalKgCO2e: number;
  breakdown: Record<string, number>;
  recommendations: Recommendation[];
};
export type Benchmarks = {
  perCapita?: {
    region: string;
    year: number;
    monthlyKgCO2: number;
    annualTonnes?: number;
    source?: string;
  }[];
  note?: string;
  scenarios?: { label: string; annualTonnes: number; source?: string }[];
  investmentAssociated?: { label: string; annualTonnes: number; source?: string; year?: number }[];
};

// Lifestyle footprint compatible with the 1.5°C goal by 2030.
const TARGET_2030 = {
  label: "1.5°C target",
  tonnes: 2.5,
  note: "Hot or Cool Institute, 1.5-Degree Lifestyles (2021), 2030 target",
};

const fmt = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });

function prettyMonth(m: string) {
  const d = new Date(`${m}-01T00:00:00`);
  return Number.isNaN(d.getTime())
    ? m
    : d.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

function Panel({
  icon: Icon,
  title,
  subtitle,
  className = "",
  children,
}: {
  icon: typeof Gauge;
  title: string;
  subtitle?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`rounded-2xl border border-border/70 bg-card p-5 sm:p-6 ${className}`}>
      <div className="mb-4 flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
          <Icon className="size-4.5" />
        </span>
        <div>
          <h3 className="font-semibold leading-tight">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

export default function ResultsView({
  res,
  month,
  bm,
  saving,
  onSave,
  onReset,
}: {
  res: CalculationResult;
  month: string;
  bm: Benchmarks | null;
  saving: boolean;
  onSave: () => void;
  onReset: () => void;
}) {
  const total = res.totalKgCO2e;
  const shown = useCountUp(total);
  const world = bm?.perCapita?.find((b) => b.region === "World");
  const vsWorld = world ? ((total - world.monthlyKgCO2) / world.monthlyKgCO2) * 100 : null;

  const markers = [
    ...(bm?.perCapita ?? []).map((b) => ({
      label: b.region,
      tonnes: b.annualTonnes ?? (b.monthlyKgCO2 * 12) / 1000,
      note: `${b.source ?? ""} ${b.year}`,
    })),
    TARGET_2030,
  ];

  const videos = useMemo(() => {
    const top = Object.entries(res.breakdown)
      .sort((a, b) => b[1] - a[1])
      .map(([k]) => CATEGORY_VIDEOS[k])
      .filter(Boolean);
    return [...new Map(top.map((v) => [v.id, v])).values()].slice(0, 2);
  }, [res.breakdown]);

  const topCategory = Object.entries(res.breakdown).sort((a, b) => b[1] - a[1])[0]?.[0];

  return (
    <section id="results" className="scroll-mt-24 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-500">
            <CheckCircle2 className="size-4" />
            ASSESSMENT COMPLETE
          </div>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Your footprint for {prettyMonth(month)}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={onSave} disabled={saving}>
            {saving ? (
              <LoaderCircle className="mr-2 size-4 animate-spin" />
            ) : (
              <Save className="mr-2 size-4" />
            )}
            Save this month
          </Button>
          <Link href="/dashboard" className={buttonVariants({ variant: "outline" })}>
            View dashboard
            <ArrowRight className="ml-2 size-4" />
          </Link>
          <Button variant="outline" onClick={onReset}>
            <RefreshCw className="mr-2 size-4" />
            Start over
          </Button>
        </div>
      </div>

      {/* Row 1: hero number + equivalents | category donut */}
      <div className="grid gap-5 lg:grid-cols-3">
        <section className="relative overflow-hidden rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/15 via-emerald-500/5 to-transparent p-6 sm:p-7 lg:col-span-2">
          <div className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="relative flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Estimated monthly footprint</p>
              <p className="mt-1 text-6xl font-semibold tracking-tight tabular-nums sm:text-7xl">
                {fmt.format(Math.round(shown * 10) / 10)}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                kg CO₂e · about {fmt.format((total * 12) / 1000)} tonnes a year
              </p>
            </div>
            {vsWorld != null && (
              <div
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium ${
                  vsWorld <= 0
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                }`}
              >
                {vsWorld <= 0 ? (
                  <TrendingDown className="size-4" />
                ) : (
                  <TrendingUp className="size-4" />
                )}
                {fmt.format(Math.abs(vsWorld))}% {vsWorld <= 0 ? "below" : "above"} the world
                average
              </div>
            )}
          </div>
          <p className="relative mb-3 mt-6 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            That&apos;s about the same as…
          </p>
          <div className="relative">
            <Equivalents totalKg={total} />
          </div>
        </section>

        <Panel
          icon={PieChart}
          title="Where it comes from"
          subtitle="Hover a slice or row for details"
        >
          <CategoryDonut breakdown={res.breakdown} />
        </Panel>
      </div>

      {/* Row 2: comparison scale | interactive action plan */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel
          icon={Gauge}
          title="Where you sit"
          subtitle="Your footprint over a year, against national averages and the 1.5°C lifestyle target"
        >
          <WhereYouSit yourTonnes={(total * 12) / 1000} markers={markers} />
          <div className="mb-4 grid grid-cols-3 gap-3">
            {[
              ...(bm?.perCapita ?? [])
                .filter((b) => b.region !== "USA")
                .map((b) => ({
                  value: `${fmt.format(total / b.monthlyKgCO2)}×`,
                  label: `the average person in ${b.region === "World" ? "the world" : b.region}`,
                })),
              {
                value:
                  total > (TARGET_2030.tonnes * 1000) / 12
                    ? `−${fmt.format(total - (TARGET_2030.tonnes * 1000) / 12)} kg`
                    : "On target",
                label:
                  total > (TARGET_2030.tonnes * 1000) / 12
                    ? `a month to reach 1.5°C (${fmt.format((1 - (TARGET_2030.tonnes * 1000) / 12 / total) * 100)}% cut)`
                    : "already within the 1.5°C lifestyle budget",
              },
            ].map((t) => (
              <div
                key={t.label}
                className="rounded-xl border border-border/70 bg-background/40 p-3"
              >
                <p className="text-xl font-semibold tabular-nums">{t.value}</p>
                <p className="text-xs leading-4 text-muted-foreground">{t.label}</p>
              </div>
            ))}
          </div>
          <p className="text-xs leading-5 text-muted-foreground">
            Country figures are fossil CO₂ per person (
            {bm?.perCapita?.[0]?.source ?? "Our World in Data"}
            ); your estimate is lifestyle CO₂e, so treat the comparison as indicative. 1.5°C target:{" "}
            {TARGET_2030.note}.
          </p>
        </Panel>

        <ActionPlan total={total} recs={res.recommendations ?? []} />
      </div>

      {/* Row 3: share card | videos for your biggest categories */}
      <div className="grid gap-5 lg:grid-cols-[590px_1fr]">
        <Panel
          icon={Share2}
          title="Share your report"
          subtitle="Post it as an image on Instagram, WhatsApp and more"
        >
          <ShareReport month={month} result={res} />
        </Panel>

        <Panel
          icon={PlayCircle}
          title="Watch next"
          subtitle={
            topCategory
              ? `Picked for your biggest sources: ${Object.entries(res.breakdown)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 2)
                  .map(([k]) => k)
                  .join(" and ")}`
              : undefined
          }
        >
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
            {videos.map((v) => (
              <YouTube key={v.id} video={v} />
            ))}
          </div>
        </Panel>
      </div>

      {bm && (bm.scenarios?.length || bm.investmentAssociated?.length) ? (
        <Panel
          icon={Cloud}
          title="Wider emissions context"
          subtitle="Not personal footprints, shown for scale only."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {[...(bm.scenarios ?? []), ...(bm.investmentAssociated ?? [])].map((s) => (
              <div
                key={s.label}
                className="flex items-baseline justify-between gap-4 rounded-xl border border-border p-4"
              >
                <div>
                  <p className="text-sm">{s.label}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{s.source}</p>
                </div>
                <p className="shrink-0 text-xl font-semibold tabular-nums">
                  {fmt.format(s.annualTonnes)} t/yr
                </p>
              </div>
            ))}
          </div>
        </Panel>
      ) : null}
    </section>
  );
}

// Tick actions on and off to see the projected footprint change live.
function ActionPlan({ total, recs }: { total: number; recs: Recommendation[] }) {
  const [on, setOn] = useState(() => new Set(recs.map((_, i) => i)));
  const maxSaving = Math.max(1, ...recs.map((r) => r.savingKgPerMonth ?? 0));
  const saved = Math.min(
    total,
    recs.reduce((s, r, i) => s + (on.has(i) ? (r.savingKgPerMonth ?? 0) : 0), 0),
  );
  const after = total - saved;
  const toggle = (i: number) =>
    setOn((cur) => {
      const next = new Set(cur);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <Panel
      icon={ListChecks}
      title="Your action plan"
      subtitle="Tick the changes you'd make and see the difference"
    >
      {recs.length ? (
        <>
          <div className="space-y-2 rounded-xl border border-border/70 bg-background/40 p-4">
            {[
              ["Now", total, "bg-muted-foreground/40"],
              ["With your plan", after, "bg-emerald-500"],
            ].map(([label, v, color]) => (
              <div key={label as string} className="flex items-center gap-3 text-sm">
                <span className="w-28 shrink-0 text-muted-foreground">{label}</span>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${color}`}
                    style={{ width: `${((v as number) / (total || 1)) * 100}%` }}
                  />
                </div>
                <span className="w-16 text-right font-semibold tabular-nums">
                  {fmt.format(v as number)}
                </span>
              </div>
            ))}
            <p className="pt-1 text-sm">
              <span className="font-semibold text-emerald-500">
                −{fmt.format(saved)} kg/month ({fmt.format((saved / (total || 1)) * 100)}%)
              </span>{" "}
              <span className="text-muted-foreground">
                · {fmt.format((saved * 12) / 1000)} t a year
              </span>
            </p>
          </div>

          <ul className="mt-3 space-y-1.5">
            {recs.map((r, i) => (
              <li key={r.action}>
                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                    on.has(i)
                      ? "border-emerald-500/30 bg-emerald-500/5"
                      : "border-border opacity-70"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={on.has(i)}
                    onChange={() => toggle(i)}
                    className="size-4 shrink-0 accent-emerald-500"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm leading-5">{r.action}</span>
                    <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-muted">
                      <span
                        className="block h-full rounded-full bg-emerald-500"
                        style={{ width: `${((r.savingKgPerMonth ?? 0) / maxSaving) * 100}%` }}
                      />
                    </span>
                  </span>
                  <span className="w-16 shrink-0 text-right text-sm font-medium tabular-nums text-emerald-500">
                    −{fmt.format(r.savingKgPerMonth ?? 0)}
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            kg CO₂e per month. Estimates, and some actions overlap.
          </p>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">No recommendations for this assessment.</p>
      )}
    </Panel>
  );
}
