"use client";

import {
  Bike,
  Bus,
  Check,
  CookingPot,
  Flag,
  Plug,
  RotateCcw,
  Salad,
  Snowflake,
  Sprout,
  Trophy,
} from "lucide-react";
import { useEffect, useState } from "react";

import { CreditedImage, YouTube } from "@/components/media";
import PageIntro, { Card } from "@/components/page-intro";
import { Button } from "@/components/ui/button";
import { IMAGES, VIDEOS } from "@/lib/media";

const DAYS = 30;
const STORAGE_KEY = "ecometrics-challenges";

// Savings are rough monthly estimates using the calculator's emission factors.
const CHALLENGES = [
  {
    id: "meat-free-weekdays",
    icon: Salad,
    title: "Meat-free weekdays",
    description: "Eat vegetarian Monday to Friday.",
    savingKg: 50,
    assumption: "Mixed diet (210 kg/month) to vegetarian (140 kg) on 5 of 7 days.",
    level: "Medium",
  },
  {
    id: "ac-24",
    icon: Snowflake,
    title: "Set the AC to 24°C",
    description: "Keep the thermostat at 24°C or above.",
    savingKg: 25,
    assumption: "~6% less energy per degree (BEE), 150 kWh/month of AC use, from 20°C.",
    level: "Easy",
  },
  {
    id: "bus-commute",
    icon: Bus,
    title: "Two car-free commutes a week",
    description: "Take the bus, metro or rail to work twice a week.",
    savingKg: 14,
    assumption: "20 km round trip, about 9 days a month, car 0.17 vs bus 0.09 kg/km.",
    level: "Medium",
  },
  {
    id: "standby",
    icon: Plug,
    title: "Kill the standby",
    description: "Switch off TVs, set-top boxes and chargers at the wall each night.",
    savingKg: 7,
    assumption: "About 10 kWh a month of standby power at 0.71 kg/kWh.",
    level: "Easy",
  },
  {
    id: "pressure-cooker",
    icon: CookingPot,
    title: "Cook smart",
    description: "Use a pressure cooker or lids on pans for every meal.",
    savingKg: 4.5,
    assumption: "15% less LPG on 10 kg a month, at 3 kg CO₂e per kg.",
    level: "Easy",
  },
  {
    id: "short-trips",
    icon: Bike,
    title: "Walk or cycle short trips",
    description: "Anything under 2 km goes on foot or by bicycle.",
    savingKg: 4,
    assumption: "40 km a month moved off a motorbike at 0.10 kg/km.",
    level: "Easy",
  },
  {
    id: "compost",
    icon: Sprout,
    title: "Compost food scraps",
    description: "Separate wet waste and compost it at home or through your society.",
    savingKg: 4,
    assumption: "15 kg of food waste a month kept out of landfill.",
    level: "Medium",
  },
] as const;

type Progress = Record<string, { start: string; done: number[] }>;

// Local calendar date as YYYY-MM-DD, so the day rolls over at local midnight.
const today = () => new Date().toLocaleDateString("en-CA");
const dayIndex = (start: string) =>
  Math.floor((Date.parse(today()) - Date.parse(start)) / 86_400_000);

export default function ChallengesPage() {
  const [progress, setProgress] = useState<Progress>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      setProgress(JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }, [progress, loaded]);

  const update = (fn: (p: Progress) => Progress) => setProgress((p) => fn({ ...p }));

  const join = (id: string) => update((p) => ({ ...p, [id]: { start: today(), done: [] } }));
  const leave = (id: string) =>
    update((p) => {
      delete p[id];
      return p;
    });
  const toggle = (id: string, day: number) =>
    update((p) => {
      const done = p[id].done.includes(day)
        ? p[id].done.filter((d) => d !== day)
        : [...p[id].done, day];
      return { ...p, [id]: { ...p[id], done } };
    });

  const savedSoFar = CHALLENGES.reduce(
    (s, c) => s + ((progress[c.id]?.done.length ?? 0) * c.savingKg) / DAYS,
    0,
  );
  const active = CHALLENGES.filter((c) => progress[c.id]);
  const potential = active.reduce((s, c) => s + c.savingKg, 0);

  return (
    <main className="min-h-screen bg-background">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(5,150,105,0.10),transparent_55%)]" />
      <div className="mx-auto max-w-6xl space-y-10 px-5 py-8 sm:px-8 sm:py-12">
        <PageIntro
          icon={Flag}
          eyebrow="30-day challenges"
          title="Build one lower-carbon habit at a time"
        >
          Pick a challenge, check in each day you stick to it, and watch the estimated savings add
          up. Progress is saved in this browser only; no account needed.
        </PageIntro>

        <section className="grid gap-4 sm:grid-cols-3" aria-label="Examples of everyday changes">
          <CreditedImage image={IMAGES.thali} imgClassName="aspect-[4/3]" />
          <CreditedImage image={IMAGES.metro} imgClassName="aspect-[4/3]" />
          <CreditedImage image={IMAGES.compost} imgClassName="aspect-[4/3]" />
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          <Summary label="Active challenges" value={`${active.length}`} />
          <Summary label="Saved so far" value={`~${savedSoFar.toFixed(1)} kg CO₂e`} />
          <Summary label="If you finish them all" value={`~${potential.toFixed(1)} kg/month`} />
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          {CHALLENGES.map((c) => {
            const Icon = c.icon;
            const p = progress[c.id];
            const current = p ? dayIndex(p.start) : -1;
            const finished = p && current >= DAYS;
            return (
              <Card key={c.id} className={p ? "border-emerald-500/30" : ""}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
                      <Icon className="size-5" />
                    </span>
                    <div>
                      <h2 className="font-semibold">{c.title}</h2>
                      <p className="text-sm text-muted-foreground">{c.description}</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
                    {c.level}
                  </span>
                </div>

                <p className="mt-4 text-sm">
                  <span className="font-semibold text-emerald-500">~{c.savingKg} kg CO₂e</span>{" "}
                  saved per month
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{c.assumption}</p>

                {!p && loaded && (
                  <Button className="mt-5" onClick={() => join(c.id)}>
                    Start challenge
                  </Button>
                )}

                {p && (
                  <div className="mt-5">
                    <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {finished ? (
                          <span className="flex items-center gap-1 text-emerald-500">
                            <Trophy className="size-3.5" /> Finished: {p.done.length}/{DAYS} days
                          </span>
                        ) : (
                          `Day ${current + 1} of ${DAYS} · ${p.done.length} checked in`
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => leave(c.id)}
                        className="flex items-center gap-1 hover:text-foreground"
                      >
                        <RotateCcw className="size-3" /> Reset
                      </button>
                    </div>
                    <div className="grid grid-cols-10 gap-1">
                      {Array.from({ length: DAYS }, (_, d) => {
                        const done = p.done.includes(d);
                        const future = d > current;
                        return (
                          <button
                            key={d}
                            type="button"
                            disabled={future}
                            onClick={() => toggle(c.id, d)}
                            aria-label={`Day ${d + 1}${done ? ", done" : ""}`}
                            aria-pressed={done}
                            className={`flex aspect-square items-center justify-center rounded text-[10px] tabular-nums transition ${
                              done
                                ? "bg-emerald-500 text-white"
                                : future
                                  ? "bg-muted/40 text-muted-foreground/40"
                                  : `bg-muted text-muted-foreground hover:bg-emerald-500/20 ${d === current ? "ring-2 ring-emerald-500" : ""}`
                            }`}
                          >
                            {done ? <Check className="size-3" /> : d + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </section>

        <section className="grid items-center gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <YouTube video={VIDEOS.beef} />
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Why the meat-free challenge saves the most
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Food is the biggest slice of a typical Ecometrics footprint. Most of a food&apos;s
              emissions come from how it is farmed, not how far it travels, and ruminant meat like
              beef and mutton sits far above everything else. This Vox explainer walks through the
              Our World in Data figures behind that.
            </p>
          </div>
        </section>

        <p className="text-xs leading-5 text-muted-foreground">
          Savings are illustrative and depend on your starting habits. For a personalised plan, use
          the calculator: its recommendations are ranked by your own numbers.
        </p>
      </div>
    </main>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
    </Card>
  );
}
