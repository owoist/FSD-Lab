"use client";

import { ArrowRight, BarChart3, Car, Globe2, Lock, Sprout, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import Bars from "@/components/bars";
import { CreditedImage, YouTube } from "@/components/media";
import PageIntro, { Card } from "@/components/page-intro";
import { buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/api";
import { IMAGES, VIDEOS } from "@/lib/media";

type Stats = {
  users: number;
  entries: number;
  minUsers: number;
  updatedAt: string;
  enoughData: boolean;
  avgMonthlyKg?: number;
  medianMonthlyKg?: number;
  avgBreakdown?: Record<string, number>;
  diets?: { diet: string; share: number }[];
  trend?: { month: string; avgKg: number; users: number }[];
  distribution?: { range: string; count: number }[];
};

type Benchmarks = {
  perCapita: {
    region: string;
    monthlyKgCO2: number;
    annualTonnes: number;
    year: number;
    source: string;
  }[];
};

// Global context. Each figure carries its source; all are approximate.
const GLOBAL_FACTS = [
  {
    value: "~37 Gt",
    label: "Fossil CO₂ emitted worldwide in 2023",
    source: "Global Carbon Project, 2023",
  },
  {
    value: "~48%",
    label: "Share of global emissions from the top 10% of emitters",
    source: "World Inequality Report, 2022",
  },
  {
    value: "~12%",
    label: "Share from the bottom 50% of the world's population",
    source: "World Inequality Report, 2022",
  },
  {
    value: "~⅓",
    label: "Share of global greenhouse gases from food systems",
    source: "Crippa et al., Nature Food, 2021",
  },
  {
    value: "420+ ppm",
    label: "Atmospheric CO₂, up from ~280 ppm before industrialisation",
    source: "NOAA Global Monitoring Laboratory",
  },
  {
    value: "0.71 kg",
    label: "CO₂ per kWh on India's grid (the calculator's default)",
    source: "Central Electricity Authority, approximate",
  },
];

const fmt = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });
const label = (s: string) => s.replace("_", "-");

function formatMonth(m: string) {
  const d = new Date(`${m}-01T00:00:00`);
  return Number.isNaN(d.getTime())
    ? m
    : d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
}

export default function StatsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [bench, setBench] = useState<Benchmarks | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/stats").then(setStats, (e) => setError(e.message || "Could not load statistics."));
    api("/api/benchmarks").then(setBench, () => {});
  }, []);

  const avg = stats?.avgMonthlyKg ?? 0;
  const breakdown = Object.entries(stats?.avgBreakdown ?? {}).sort((a, b) => b[1] - a[1]);
  const maxBucket = Math.max(1, ...(stats?.distribution ?? []).map((b) => b.count));
  const maxTrend = Math.max(1, ...(stats?.trend ?? []).map((t) => t.avgKg));
  const benchRows: [string, number][] = [
    ...(bench?.perCapita ?? []).map((b) => [b.region, b.monthlyKgCO2] as [string, number]),
    ...(stats?.enoughData ? [["Ecometrics avg", avg] as [string, number]] : []),
  ];

  return (
    <main className="min-h-screen bg-background">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(5,150,105,0.10),transparent_55%)]" />
      <div className="mx-auto max-w-6xl space-y-10 px-5 py-8 sm:px-8 sm:py-12">
        <PageIntro icon={BarChart3} eyebrow="Open statistics" title="Footprints in numbers">
          Anonymous figures from the Ecometrics community, set beside global data. Community numbers
          are aggregates only and are withheld until at least {stats?.minUsers ?? 5} people have
          contributed.
        </PageIntro>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight">The Ecometrics community</h2>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-500"
            >
              {error}
            </div>
          )}

          {!stats && !error && <div className="h-40 animate-pulse rounded-2xl bg-muted" />}

          {stats && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat icon={Users} label="Contributors" value={fmt.format(stats.users)} />
              <Stat icon={BarChart3} label="Months logged" value={fmt.format(stats.entries)} />
              <Stat
                icon={Sprout}
                label="Average month"
                value={stats.enoughData ? `${fmt.format(avg)} kg` : "—"}
                detail={
                  stats.enoughData
                    ? `Median ${fmt.format(stats.medianMonthlyKg ?? 0)} kg CO₂e`
                    : undefined
                }
              />
              <Stat
                icon={Car}
                label="Average month as car travel"
                value={stats.enoughData ? `${fmt.format(Math.round(avg / 0.17))} km` : "—"}
                detail={stats.enoughData ? "At 0.17 kg CO₂e per km" : undefined}
              />
            </div>
          )}

          {stats && !stats.enoughData && (
            <Card className="flex items-start gap-4">
              <Lock className="mt-0.5 size-5 shrink-0 text-emerald-500" />
              <div className="text-sm leading-6 text-muted-foreground">
                <p className="font-medium text-foreground">Not enough data yet</p>
                Detailed community figures appear once {stats.minUsers} people have saved a month,
                so no one's entries can be picked out. {Math.max(0, stats.minUsers - stats.users)}{" "}
                to go.{" "}
                <Link
                  href="/login?mode=signup"
                  className="text-emerald-500 underline-offset-4 hover:underline"
                >
                  Add yours
                </Link>
                .
              </div>
            </Card>
          )}

          {stats?.enoughData && (
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <h3 className="font-semibold">Where the average month comes from</h3>
                <p className="mb-4 mt-1 text-xs text-muted-foreground">
                  kg CO₂e per month, by category
                </p>
                <Bars rows={breakdown} max={breakdown[0]?.[1] ?? 1} />
              </Card>

              <Card>
                <h3 className="font-semibold">How monthly footprints are spread</h3>
                <p className="mb-4 mt-1 text-xs text-muted-foreground">
                  Saved months by total kg CO₂e
                </p>
                <div className="flex h-40 items-end gap-1.5">
                  {stats.distribution?.map((b) => (
                    <div key={b.range} className="flex flex-1 flex-col items-center gap-1">
                      <span className="text-[10px] tabular-nums text-muted-foreground">
                        {b.count}
                      </span>
                      <div
                        className="w-full rounded-t bg-primary"
                        style={{ height: `${(b.count / maxBucket) * 120}px` }}
                        title={`${b.count} months`}
                      />
                      <span className="text-[10px] tabular-nums text-muted-foreground">
                        {b.range}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              {!!stats.trend?.length && (
                <Card>
                  <h3 className="font-semibold">Community average over time</h3>
                  <p className="mb-4 mt-1 text-xs text-muted-foreground">
                    Months with fewer than {stats.minUsers} contributors are hidden
                  </p>
                  <div className="flex h-40 items-end gap-1.5">
                    {stats.trend.map((t) => (
                      <div key={t.month} className="flex flex-1 flex-col items-center gap-1">
                        <span className="text-[10px] tabular-nums text-muted-foreground">
                          {Math.round(t.avgKg)}
                        </span>
                        <div
                          className="w-full rounded-t bg-emerald-500"
                          style={{ height: `${(t.avgKg / maxTrend) * 120}px` }}
                          title={`${t.avgKg} kg, ${t.users} contributors`}
                        />
                        <span className="text-[10px] text-muted-foreground">
                          {formatMonth(t.month)}
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              <Card>
                <h3 className="font-semibold">Diets reported</h3>
                <p className="mb-4 mt-1 text-xs text-muted-foreground">Share of saved months, %</p>
                <Bars rows={(stats.diets ?? []).map((d) => [label(d.diet), d.share])} max={100} />
              </Card>
            </div>
          )}
        </section>

        {benchRows.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight">Per person, per month</h2>
            <Card>
              <Bars rows={benchRows} max={Math.max(...benchRows.map((r) => r[1]))} />
              <p className="mt-4 text-xs leading-5 text-muted-foreground">
                Country figures are fossil CO₂ per capita ({bench?.perCapita[0]?.year}, Our World in
                Data / Global Carbon Project). Ecometrics estimates are lifestyle CO₂e and cover
                fewer sources, so treat the comparison as indicative.
              </p>
            </Card>
          </section>
        )}

        <section className="space-y-4">
          <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
            <Globe2 className="size-5 text-emerald-500" />
            The bigger picture
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GLOBAL_FACTS.map((f) => (
              <Card key={f.label}>
                <p className="text-3xl font-semibold tracking-tight text-emerald-500">{f.value}</p>
                <p className="mt-2 text-sm leading-6">{f.label}</p>
                <p className="mt-3 text-xs text-muted-foreground">{f.source}</p>
              </Card>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <h3 className="font-semibold">The Keeling Curve</h3>
              <p className="mb-4 mt-1 text-sm leading-6 text-muted-foreground">
                CO₂ in the air has been measured continuously at Mauna Loa, Hawaii, since 1958. The
                yearly wiggle is plants breathing with the seasons; the climb is us.
              </p>
              <CreditedImage
                image={IMAGES.keelingCurve}
                imgClassName="aspect-[3/2] bg-white object-contain"
              />
            </Card>
            <Card>
              <h3 className="font-semibold">Who is responsible, and who needs to act?</h3>
              <p className="mb-4 mt-1 text-sm leading-6 text-muted-foreground">
                The same Global Carbon Project and Our World in Data figures as above, looked at by
                country, by person and over history.
              </p>
              <YouTube video={VIDEOS.whoIsResponsible} />
            </Card>
          </div>
        </section>

        <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-6 sm:flex-row sm:items-center">
          <p className="text-sm leading-6">
            See how your own month compares, and add it to these figures anonymously.
          </p>
          <Link href="/dashboard/calculator" className={buttonVariants()}>
            Calculate my footprint
            <ArrowRight className="ml-1.5 size-4" />
          </Link>
        </section>

        {stats && (
          <p className="text-xs text-muted-foreground">
            Community figures refresh every 5 minutes. Last computed{" "}
            {new Date(stats.updatedAt).toLocaleString("en-IN")}.
          </p>
        )}
      </div>
    </main>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: typeof Users;
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
          <Icon className="size-5" />
        </span>
      </div>
      <p className="mt-5 text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
      {detail && <p className="mt-2 text-xs text-muted-foreground">{detail}</p>}
    </Card>
  );
}
